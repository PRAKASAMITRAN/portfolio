import * as cheerio from 'cheerio';
import crypto from 'crypto';
import Parser from 'rss-parser';
import { isSameDomain, resolveUrl, isBloatwareLink } from './url-utils';

const rssParser = new Parser();

export interface ParsedDocument {
  url: string;
  title: string;
  extractedText: string;
  links: string[]; // Strictly same-domain links only!
  publishedDate?: Date;
  contentHash: string;
  isPdf: boolean;
  isFeed: boolean;
  metadata?: Record<string, unknown>;
}

export function computeHash(content: string): string {
  return crypto.createHash('sha256').update(content.trim().toLowerCase()).digest('hex');
}

/**
 * Parses an HTML string into structured content and strictly same-domain links.
 */
export function parseHtml(html: string, baseUrl: string): ParsedDocument {
  const $ = cheerio.load(html);

  // Extract title
  const title =
    $('meta[property="og:title"]').attr('content') ||
    $('title').text().trim() ||
    $('h1').first().text().trim() ||
    'Notice from ' + new URL(baseUrl).hostname;

  // Extract published date if present in meta
  let publishedDate: Date | undefined;
  const rawDate =
    $('meta[property="article:published_time"]').attr('content') ||
    $('meta[name="pubdate"]').attr('content') ||
    $('time[datetime]').first().attr('datetime');

  if (rawDate) {
    const parsed = new Date(rawDate);
    if (!isNaN(parsed.getTime())) {
      publishedDate = parsed;
    }
  }

  // Extract same-domain internal links excluding bloatware/ad links
  const linksSet = new Set<string>();
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    if (href) {
      const resolved = resolveUrl(href, baseUrl);
      if (resolved && isSameDomain(resolved, baseUrl) && !isBloatwareLink(resolved)) {
        linksSet.add(resolved);
      }
    }
  });

  // Remove ads, trackers, cookie banners, navigation, and bloated boilerplate elements
  const bloatwareSelectors = [
    'script',
    'style',
    'noscript',
    'svg',
    'iframe',
    'canvas',
    'form',
    'nav',
    'footer',
    'aside',
    '.ad',
    '.ads',
    '.advertisement',
    '.ad-banner',
    '.ad-container',
    '.ad-wrapper',
    '.ad-slot',
    '.adsbygoogle',
    '.google-ad',
    '.cookie-banner',
    '.cookie-consent',
    '.cookie-notice',
    '.consent-modal',
    '.social-share',
    '.share-buttons',
    '.popup-overlay',
    '[data-ad]',
    '[data-ad-slot]',
    '[data-ad-client]',
    '[aria-label*="advertisement" i]',
    '[aria-label*="sponsored" i]',
  ];
  $(bloatwareSelectors.join(', ')).remove();

  // Extract clean text
  const rawText = $('body').text() || $('html').text();
  const cleanText = rawText
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  const contentHash = computeHash(cleanText);

  return {
    url: baseUrl,
    title,
    extractedText: cleanText,
    links: Array.from(linksSet),
    publishedDate,
    contentHash,
    isPdf: false,
    isFeed: false,
  };
}

/**
 * Parses a PDF buffer into extracted text and metadata.
 */
export async function parsePdf(pdfBuffer: Buffer, url: string): Promise<ParsedDocument> {
  let extractedText = '';
  let title = 'PDF Notice: ' + url.split('/').pop();

  try {
    // Dynamic import to handle differences in pdf-parse export structures
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pdf = require('pdf-parse');
    const data = await pdf(pdfBuffer);
    extractedText = (data.text || '')
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();

    if (data.info?.Title && typeof data.info.Title === 'string' && data.info.Title.trim().length > 0) {
      title = data.info.Title.trim();
    }
  } catch (err) {
    console.warn(`[PDF Parser] Fallback for ${url}:`, err);
    // Simple text extraction fallback from PDF stream if pdf-parse fails
    extractedText = pdfBuffer
      .toString('latin1')
      .replace(/[^\x20-\x7E\n]/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  const contentHash = computeHash(extractedText);

  return {
    url,
    title,
    extractedText,
    links: [], // PDFs don't yield crawl links in this pass
    contentHash,
    isPdf: true,
    isFeed: false,
  };
}

/**
 * Parses an RSS/Atom feed into aggregated notice text.
 */
export async function parseRss(feedXml: string, url: string): Promise<ParsedDocument> {
  try {
    const feed = await rssParser.parseString(feedXml);
    const title = feed.title || 'Feed: ' + url;

    const linksSet = new Set<string>();
    const textPieces: string[] = [];

    if (feed.items) {
      for (const item of feed.items) {
        textPieces.push(`Notice: ${item.title || ''} - ${item.contentSnippet || item.content || ''}`);
        if (item.link) {
          const resolved = resolveUrl(item.link, url);
          if (resolved && isSameDomain(resolved, url)) {
            linksSet.add(resolved);
          }
        }
      }
    }

    const cleanText = textPieces.join('\n\n');
    const contentHash = computeHash(cleanText);

    return {
      url,
      title,
      extractedText: cleanText,
      links: Array.from(linksSet),
      contentHash,
      isPdf: false,
      isFeed: true,
    };
  } catch {
    // If not a valid feed, fall back to HTML parser
    return parseHtml(feedXml, url);
  }
}

/**
 * Parses an XML sitemap into a list of strictly same-domain opportunity URLs.
 */
export function parseSitemap(sitemapXml: string, baseUrl: string): string[] {
  try {
    const $ = cheerio.load(sitemapXml, { xmlMode: true });
    const urls: string[] = [];
    $('loc').each((_, el) => {
      const loc = $(el).text().trim();
      if (loc) {
        const resolved = resolveUrl(loc, baseUrl);
        if (resolved && isSameDomain(resolved, baseUrl) && !isBloatwareLink(resolved)) {
          urls.push(resolved);
        }
      }
    });
    return urls;
  } catch {
    return [];
  }
}
