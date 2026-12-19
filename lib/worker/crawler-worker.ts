import { db } from '../db';
import { getOrFetchPage } from '../crawler/cache';
import { isSameDomain } from '../crawler/url-utils';
import { parseSitemap } from '../crawler/parser';
import { politeFetch } from '../crawler/fetcher';
import { findKeywordMatches, parseKeywords } from '../matching/keyword-matcher';
import { findSemanticSynonymMatches, evaluateInterestDescriptionRelevance } from '../matching/semantic-matcher';
import { analyzeNoticeWithAi } from '../matching/ai-service';
import { computeAlertFingerprint, isDuplicateAlert } from '../matching/deduplication';
import { dispatchAlertNotifications } from '../notifications/channels';

const MAX_DOMAIN_PAGES = parseInt(process.env.MAX_PAGES_PER_DOMAIN || '25', 10);

export interface ScanResult {
  watchId: string;
  watchName: string;
  status: 'SUCCESS' | 'FAILED' | 'NO_CHANGE';
  pagesScanned: number;
  matchesFound: number;
  newAlertsCreated: number;
  errorMessage?: string;
  durationMs: number;
}

/**
 * Calculates next check time based on frequency and exponential error backoff.
 */
export function calculateNextCheckTime(frequency: string, consecutiveErrors: number = 0): Date {
  let intervalMs = 6 * 60 * 60 * 1000; // default 6h

  if (frequency === 'HOURLY') intervalMs = 60 * 60 * 1000;
  else if (frequency === 'DAILY') intervalMs = 24 * 60 * 60 * 1000;

  // Exponential backoff for repeated errors: double interval up to 48 hours max
  if (consecutiveErrors > 0) {
    const multiplier = Math.min(Math.pow(2, consecutiveErrors), 8);
    intervalMs = intervalMs * multiplier;
  }

  return new Date(Date.now() + intervalMs);
}

/**
 * Executes a scan for a single watch.
 * Strict boundary: ONLY the starting URL or same-domain pages if DOMAIN mode selected.
 */
export async function executeWatchScan(
  watchId: string,
  options: { forceRefresh?: boolean } = {}
): Promise<ScanResult> {
  const startTime = Date.now();

  const watch = await db.watch.findUnique({
    where: { id: watchId },
    include: {
      user: {
        include: {
          preferences: true,
        },
      },
    },
  });

  if (!watch) {
    throw new Error(`Watch ${watchId} not found`);
  }

  const keywordsList = parseKeywords(watch.keywords);
  const isSemanticEnabled = watch.user.preferences?.semanticMatchingEnabled ?? false;

  // Retrieve user negative feedback terms to filter unwanted alerts
  const irrelevantAlerts = await db.alert.findMany({
    where: {
      userId: watch.userId,
      userFeedback: 'IRRELEVANT',
    },
    select: { matchedKeyword: true },
    take: 20,
  });
  const negativeTerms = irrelevantAlerts.map((a) => a.matchedKeyword);

  const pagesToScan: string[] = [watch.startingUrl];
  const scannedPages = new Set<string>();
  let totalMatchesFound = 0;
  let newAlertsCreated = 0;
  let crawlError: string | undefined;

  try {
    while (pagesToScan.length > 0 && scannedPages.size < (watch.trackingMode === 'DOMAIN' ? MAX_DOMAIN_PAGES : 1)) {
      const currentUrl = pagesToScan.shift()!;
      if (scannedPages.has(currentUrl)) continue;
      scannedPages.add(currentUrl);

      // Verify domain boundary
      if (!isSameDomain(currentUrl, watch.startingUrl)) {
        continue; // Never crawl outside user-approved domain!
      }

      // Fetch or read from shared cache
      const fetchResult = await getOrFetchPage(currentUrl, {
        forceRefresh: options.forceRefresh,
      });

      if (!fetchResult.success || !fetchResult.doc) {
        if (!crawlError) {
          crawlError = fetchResult.error || 'Failed to fetch page';
        }
        continue;
      }

      const doc = fetchResult.doc;

      // In domain mode, queue discovered same-domain links up to limit
      if (watch.trackingMode === 'DOMAIN') {
        if (scannedPages.size === 1) {
          try {
            const origin = new URL(watch.startingUrl).origin;
            const sitemapUrl = `${origin}/sitemap.xml`;
            const sitemapFetch = await politeFetch(sitemapUrl, { timeoutMs: 5000 });
            if (sitemapFetch.statusCode === 200 && sitemapFetch.text) {
              const sitemapLinks = parseSitemap(sitemapFetch.text, watch.startingUrl);
              for (const link of sitemapLinks) {
                if (!scannedPages.has(link) && !pagesToScan.includes(link) && isSameDomain(link, watch.startingUrl)) {
                  pagesToScan.push(link);
                  if (pagesToScan.length >= MAX_DOMAIN_PAGES * 3) break;
                }
              }
            }
          } catch {
            // Sitemap is optional; continue normal internal link crawling
          }
        }

        if (doc.links.length > 0) {
          for (const link of doc.links) {
            if (!scannedPages.has(link) && !pagesToScan.includes(link) && isSameDomain(link, watch.startingUrl)) {
              pagesToScan.push(link);
              if (pagesToScan.length >= MAX_DOMAIN_PAGES * 3) break;
            }
          }
        }
      }

      // 1. Exact Keyword & Phrase Matching
      const keywordMatches = findKeywordMatches(doc.extractedText, keywordsList);

      for (const match of keywordMatches) {
        totalMatchesFound++;
        const fingerprint = computeAlertFingerprint(
          watch.userId,
          watch.id,
          currentUrl,
          match.matchedKeyword,
          match.excerpt
        );

        const isDuplicate = await isDuplicateAlert(watch.userId, fingerprint);
        if (isDuplicate) {
          continue; // Deduplicate: don't bombard user with repeated alert
        }

        // Optional AI structured info extraction
        const aiData = await analyzeNoticeWithAi(
          doc.extractedText,
          watch.interestDescription || match.matchedKeyword,
          currentUrl
        );

        const alert = await db.alert.create({
          data: {
            userId: watch.userId,
            watchId: watch.id,
            title: doc.title,
            sourceUrl: currentUrl,
            matchedKeyword: match.matchedKeyword,
            relevanceReason: `Exact ${match.matchType.toLowerCase()} match for "${match.matchedKeyword}"`,
            relevanceScore: 1.0,
            matchType: match.matchType,
            excerpt: match.excerpt,
            deadlineDate: match.extractedDeadline || (aiData.deadline ? new Date(aiData.deadline) : null),
            structuredData: JSON.stringify(aiData),
            fingerprint,
          },
        });

        newAlertsCreated++;

        // Dispatch notifications (in-app, email, push)
        await dispatchAlertNotifications({
          alertId: alert.id,
          userId: watch.userId,
          userEmail: watch.user.email,
          userName: watch.user.name,
          watchName: watch.name,
          sourceUrl: currentUrl,
          matchedKeyword: match.matchedKeyword,
          relevanceReason: alert.relevanceReason,
          excerpt: alert.excerpt,
          deadlineDate: alert.deadlineDate,
        });
      }

      // 2. Semantic Relevance Matching (only if enabled by user)
      if (isSemanticEnabled) {
        const semanticMatches = findSemanticSynonymMatches(doc.extractedText, keywordsList);

        for (const sMatch of semanticMatches) {
          // If we already matched the exact keyword on this page, avoid redundant semantic alert
          const fingerprint = computeAlertFingerprint(
            watch.userId,
            watch.id,
            currentUrl,
            sMatch.matchedConcept,
            sMatch.excerpt
          );

          const isDuplicate = await isDuplicateAlert(watch.userId, fingerprint);
          if (isDuplicate) continue;

          totalMatchesFound++;

          const aiData = await analyzeNoticeWithAi(
            doc.extractedText,
            watch.interestDescription || sMatch.matchedConcept,
            currentUrl
          );

          const alert = await db.alert.create({
            data: {
              userId: watch.userId,
              watchId: watch.id,
              title: doc.title,
              sourceUrl: currentUrl,
              matchedKeyword: sMatch.matchedConcept,
              relevanceReason: sMatch.relevanceReason,
              relevanceScore: sMatch.relevanceScore,
              matchType: 'SEMANTIC_KEYWORD',
              excerpt: sMatch.excerpt,
              deadlineDate: sMatch.extractedDeadline,
              structuredData: JSON.stringify(aiData),
              fingerprint,
            },
          });

          newAlertsCreated++;

          await dispatchAlertNotifications({
            alertId: alert.id,
            userId: watch.userId,
            userEmail: watch.user.email,
            userName: watch.user.name,
            watchName: watch.name,
            sourceUrl: currentUrl,
            matchedKeyword: sMatch.matchedConcept,
            relevanceReason: alert.relevanceReason,
            excerpt: alert.excerpt,
            deadlineDate: alert.deadlineDate,
          });
        }

        // Natural-language interest evaluation
        if (watch.interestDescription && watch.interestDescription.trim().length > 5) {
          const interestEval = evaluateInterestDescriptionRelevance(
            doc.extractedText,
            watch.interestDescription,
            negativeTerms
          );

          if (interestEval.score >= (watch.user.preferences?.minRelevanceScore ?? 0.7)) {
            const fingerprint = computeAlertFingerprint(
              watch.userId,
              watch.id,
              currentUrl,
              'Interest Description Match',
              interestEval.excerpt || ''
            );

            const isDuplicate = await isDuplicateAlert(watch.userId, fingerprint);
            if (!isDuplicate) {
              totalMatchesFound++;

              const aiData = await analyzeNoticeWithAi(
                doc.extractedText,
                watch.interestDescription,
                currentUrl
              );

              const alert = await db.alert.create({
                data: {
                  userId: watch.userId,
                  watchId: watch.id,
                  title: doc.title,
                  sourceUrl: currentUrl,
                  matchedKeyword: 'Semantic Interest Match',
                  relevanceReason: interestEval.reason,
                  relevanceScore: interestEval.score,
                  matchType: 'AI_SEMANTIC',
                  excerpt: interestEval.excerpt || doc.extractedText.slice(0, 200),
                  deadlineDate: aiData.deadline ? new Date(aiData.deadline) : null,
                  structuredData: JSON.stringify(aiData),
                  fingerprint,
                },
              });

              newAlertsCreated++;

              await dispatchAlertNotifications({
                alertId: alert.id,
                userId: watch.userId,
                userEmail: watch.user.email,
                userName: watch.user.name,
                watchName: watch.name,
                sourceUrl: currentUrl,
                matchedKeyword: 'Semantic Interest',
                relevanceReason: alert.relevanceReason,
                excerpt: alert.excerpt,
                deadlineDate: alert.deadlineDate,
              });
            }
          }
        }
      }
    }

    const durationMs = Date.now() - startTime;
    const isSuccess = !crawlError || scannedPages.size > 0;
    const consecutiveErrors = isSuccess ? 0 : watch.consecutiveErrors + 1;
    const nextCheckAt = calculateNextCheckTime(watch.checkFrequency, consecutiveErrors);

    await db.watch.update({
      where: { id: watch.id },
      data: {
        lastCheckedAt: new Date(),
        nextCheckAt,
        lastError: crawlError || null,
        consecutiveErrors,
      },
    });

    const status = !isSuccess ? 'FAILED' : newAlertsCreated > 0 ? 'SUCCESS' : 'NO_CHANGE';

    await db.watchChangeLog.create({
      data: {
        watchId: watch.id,
        status,
        pagesScanned: scannedPages.size,
        matchesFound: newAlertsCreated,
        errorMessage: crawlError || null,
        durationMs,
      },
    });

    return {
      watchId: watch.id,
      watchName: watch.name,
      status,
      pagesScanned: scannedPages.size,
      matchesFound: totalMatchesFound,
      newAlertsCreated,
      errorMessage: crawlError,
      durationMs,
    };
  } catch (err: unknown) {
    const error = err as Error;
    const durationMs = Date.now() - startTime;
    const nextCheckAt = calculateNextCheckTime(watch.checkFrequency, watch.consecutiveErrors + 1);

    await db.watch.update({
      where: { id: watch.id },
      data: {
        lastCheckedAt: new Date(),
        nextCheckAt,
        lastError: error.message,
        consecutiveErrors: watch.consecutiveErrors + 1,
      },
    });

    await db.watchChangeLog.create({
      data: {
        watchId: watch.id,
        status: 'FAILED',
        pagesScanned: scannedPages.size,
        matchesFound: 0,
        errorMessage: error.message,
        durationMs,
      },
    });

    return {
      watchId: watch.id,
      watchName: watch.name,
      status: 'FAILED',
      pagesScanned: scannedPages.size,
      matchesFound: 0,
      newAlertsCreated: 0,
      errorMessage: error.message,
      durationMs,
    };
  }
}

/**
 * Runs a scan batch across all active watches that are due for checking.
 */
export async function runPendingWatchesScan(limit: number = 20): Promise<ScanResult[]> {
  const now = new Date();

  const dueWatches = await db.watch.findMany({
    where: {
      isPaused: false,
      OR: [{ nextCheckAt: null }, { nextCheckAt: { lte: now } }],
    },
    take: limit,
    orderBy: { nextCheckAt: 'asc' },
  });

  const results: ScanResult[] = [];

  for (const watch of dueWatches) {
    const res = await executeWatchScan(watch.id);
    results.push(res);
  }

  return results;
}
