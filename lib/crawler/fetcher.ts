import { DEFAULT_USER_AGENT } from './robots';

interface FetchResult {
  url: string;
  statusCode: number;
  contentType: string;
  data: Buffer;
  text: string;
  etag?: string;
  lastModified?: string;
  error?: string;
}

// Track last request time per hostname to guarantee polite crawl delays
const LAST_REQUEST_PER_DOMAIN = new Map<string, number>();

async function enforceDomainRateLimit(url: string, minimumDelayMs: number = 1000): Promise<void> {
  try {
    const host = new URL(url).hostname;
    const lastTime = LAST_REQUEST_PER_DOMAIN.get(host) || 0;
    const now = Date.now();
    const elapsed = now - lastTime;

    if (elapsed < minimumDelayMs) {
      const waitTime = minimumDelayMs - elapsed;
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }

    LAST_REQUEST_PER_DOMAIN.set(host, Date.now());
  } catch {
    // If URL is invalid, let fetch handle the error
  }
}

export async function politeFetch(
  targetUrl: string,
  options: {
    etag?: string;
    lastModified?: string;
    timeoutMs?: number;
    crawlDelayMs?: number;
  } = {}
): Promise<FetchResult> {
  const { etag, lastModified, timeoutMs = 12000, crawlDelayMs = 1000 } = options;

  await enforceDomainRateLimit(targetUrl, crawlDelayMs);

  const headers: Record<string, string> = {
    'User-Agent': DEFAULT_USER_AGENT,
    Accept:
      'text/html,application/xhtml+xml,application/xml;q=0.9,application/pdf;q=0.8,application/rss+xml;q=0.8,*/*;q=0.7',
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'gzip, deflate, br',
    Connection: 'keep-alive',
  };

  if (etag) headers['If-None-Match'] = etag;
  if (lastModified) headers['If-Modified-Since'] = lastModified;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(targetUrl, {
      method: 'GET',
      headers,
      signal: controller.signal,
      redirect: 'follow',
    });
    clearTimeout(timeout);

    const contentType = response.headers.get('content-type') || 'text/html';
    const resEtag = response.headers.get('etag') || undefined;
    const resLastModified = response.headers.get('last-modified') || undefined;

    // 304 Not Modified
    if (response.status === 304) {
      return {
        url: targetUrl,
        statusCode: 304,
        contentType,
        data: Buffer.alloc(0),
        text: '',
        etag: resEtag || etag,
        lastModified: resLastModified || lastModified,
      };
    }

    if (!response.ok) {
      return {
        url: targetUrl,
        statusCode: response.status,
        contentType,
        data: Buffer.alloc(0),
        text: '',
        error: `HTTP ${response.status}: ${response.statusText}`,
      };
    }

    // Safety check on content length
    const contentLength = Number(response.headers.get('content-length') || '0');
    if (contentLength > 15 * 1024 * 1024) {
      return {
        url: targetUrl,
        statusCode: 413,
        contentType,
        data: Buffer.alloc(0),
        text: '',
        error: 'Page content exceeds 15MB limit',
      };
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const text = buffer.toString('utf-8');

    return {
      url: response.url || targetUrl, // Follow redirect target
      statusCode: response.status,
      contentType,
      data: buffer,
      text,
      etag: resEtag,
      lastModified: resLastModified,
    };
  } catch (err: unknown) {
    clearTimeout(timeout);
    const error = err as Error;
    const isTimeout = error.name === 'AbortError';
    return {
      url: targetUrl,
      statusCode: 0,
      contentType: '',
      data: Buffer.alloc(0),
      text: '',
      error: isTimeout ? `Request timed out after ${timeoutMs}ms` : error.message,
    };
  }
}
