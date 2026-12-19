import { db } from '../db';
import { isUrlAllowedByRobots } from './robots';
import { politeFetch } from './fetcher';
import { parseHtml, parsePdf, parseRss, ParsedDocument } from './parser';
import { extractHostname, isPdfUrl, isRssUrl, normalizeUrl } from './url-utils';

const CACHE_FRESHNESS_MS = 15 * 60 * 1000; // 15 minutes shared cache window across all users

export interface FetchPageResult {
  url: string;
  success: boolean;
  doc?: ParsedDocument;
  isCached: boolean;
  hasChanged: boolean;
  error?: string;
  statusCode?: number;
}

/**
 * Ensures one public page is fetched once per interval across all users.
 * Respects robots.txt, domain boundaries, rate limits, and 304 conditional fetches.
 */
export async function getOrFetchPage(
  rawUrl: string,
  options: { forceRefresh?: boolean } = {}
): Promise<FetchPageResult> {
  const url = normalizeUrl(rawUrl);
  const domain = extractHostname(url);
  const now = new Date();

  // 1. Check existing MonitoredPage in DB
  const existingPage = await db.monitoredPage.findUnique({
    where: { url },
  });

  const isRecent =
    existingPage &&
    existingPage.lastFetchedAt &&
    now.getTime() - new Date(existingPage.lastFetchedAt).getTime() < CACHE_FRESHNESS_MS;

  if (isRecent && !options.forceRefresh && existingPage.extractedText && !existingPage.error) {
    // Return cached page immediately without network overhead
    return {
      url,
      success: true,
      doc: {
        url,
        title: existingPage.title || 'Cached Notice',
        extractedText: existingPage.extractedText,
        links: [], // Sub-crawls only happen on fresh fetch
        contentHash: existingPage.contentHash || '',
        isPdf: existingPage.contentType?.includes('pdf') ?? false,
        isFeed: existingPage.contentType?.includes('xml') ?? false,
      },
      isCached: true,
      hasChanged: false,
      statusCode: existingPage.statusCode ?? 200,
    };
  }

  // 2. Robots.txt compliance check
  const robotsCheck = await isUrlAllowedByRobots(url);
  if (!robotsCheck.allowed) {
    const errorMsg = robotsCheck.reason || 'Blocked by website robots.txt';
    await db.monitoredPage.upsert({
      where: { url },
      create: {
        url,
        normalizedDomain: domain,
        error: errorMsg,
        lastFetchedAt: now,
      },
      update: {
        error: errorMsg,
        lastFetchedAt: now,
      },
    });

    return {
      url,
      success: false,
      isCached: false,
      hasChanged: false,
      error: errorMsg,
    };
  }

  // 3. Perform polite conditional fetch
  const fetchResult = await politeFetch(url, {
    etag: existingPage?.etag || undefined,
    lastModified: existingPage?.lastModified || undefined,
    crawlDelayMs: robotsCheck.crawlDelay || 1000,
  });

  if (fetchResult.error || (fetchResult.statusCode !== 200 && fetchResult.statusCode !== 304)) {
    const errorMsg = fetchResult.error || `HTTP ${fetchResult.statusCode}`;
    await db.monitoredPage.upsert({
      where: { url },
      create: {
        url,
        normalizedDomain: domain,
        error: errorMsg,
        statusCode: fetchResult.statusCode,
        lastFetchedAt: now,
      },
      update: {
        error: errorMsg,
        statusCode: fetchResult.statusCode,
        lastFetchedAt: now,
      },
    });

    return {
      url,
      success: false,
      isCached: false,
      hasChanged: false,
      error: errorMsg,
      statusCode: fetchResult.statusCode,
    };
  }

  // 4. Handle 304 Not Modified
  if (fetchResult.statusCode === 304 && existingPage && existingPage.extractedText) {
    await db.monitoredPage.update({
      where: { url },
      data: {
        lastFetchedAt: now,
        error: null,
      },
    });

    return {
      url,
      success: true,
      doc: {
        url,
        title: existingPage.title || 'Page Notice',
        extractedText: existingPage.extractedText,
        links: [],
        contentHash: existingPage.contentHash || '',
        isPdf: existingPage.contentType?.includes('pdf') ?? false,
        isFeed: existingPage.contentType?.includes('xml') ?? false,
      },
      isCached: true,
      hasChanged: false,
      statusCode: 304,
    };
  }

  // 5. Parse content (PDF, RSS, or HTML)
  let parsedDoc: ParsedDocument;
  const contentType = fetchResult.contentType.toLowerCase();

  if (contentType.includes('pdf') || isPdfUrl(url)) {
    parsedDoc = await parsePdf(fetchResult.data, url);
  } else if (contentType.includes('rss') || contentType.includes('xml') || isRssUrl(url)) {
    parsedDoc = await parseRss(fetchResult.text, url);
  } else {
    parsedDoc = parseHtml(fetchResult.text, url);
  }

  const hasChanged = !existingPage || existingPage.contentHash !== parsedDoc.contentHash;

  // 6. Update database record and record new version if content changed
  const monitoredPage = await db.monitoredPage.upsert({
    where: { url },
    create: {
      url,
      normalizedDomain: domain,
      contentHash: parsedDoc.contentHash,
      title: parsedDoc.title,
      extractedText: parsedDoc.extractedText,
      contentType,
      lastFetchedAt: now,
      statusCode: fetchResult.statusCode,
      etag: fetchResult.etag,
      lastModified: fetchResult.lastModified,
      error: null,
    },
    update: {
      contentHash: parsedDoc.contentHash,
      title: parsedDoc.title,
      extractedText: parsedDoc.extractedText,
      contentType,
      lastFetchedAt: now,
      statusCode: fetchResult.statusCode,
      etag: fetchResult.etag,
      lastModified: fetchResult.lastModified,
      error: null,
    },
  });

  if (hasChanged) {
    await db.pageVersion.create({
      data: {
        monitoredPageId: monitoredPage.id,
        contentHash: parsedDoc.contentHash,
        snippet: parsedDoc.extractedText.slice(0, 300),
        detectedAt: now,
      },
    });
  }

  return {
    url,
    success: true,
    doc: parsedDoc,
    isCached: false,
    hasChanged,
    statusCode: fetchResult.statusCode,
  };
}
