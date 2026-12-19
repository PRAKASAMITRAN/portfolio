import robotsParser from 'robots-parser';

interface CachedRobots {
  parser: ReturnType<typeof robotsParser> | null;
  fetchedAt: number;
}

const ROBOTS_CACHE = new Map<string, CachedRobots>();
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export const DEFAULT_USER_AGENT =
  process.env.BOT_USER_AGENT || 'NoticeWatchBot/1.0 (+http://localhost:3000/bot; opportunity-checker)';

export async function isUrlAllowedByRobots(
  targetUrl: string,
  userAgent: string = DEFAULT_USER_AGENT
): Promise<{ allowed: boolean; reason?: string; crawlDelay?: number }> {
  try {
    const parsed = new URL(targetUrl);
    // robots.txt is always at the root of the origin
    const robotsUrl = `${parsed.protocol}//${parsed.host}/robots.txt`;

    const now = Date.now();
    const cached = ROBOTS_CACHE.get(robotsUrl);

    let parser: ReturnType<typeof robotsParser> | null = null;

    if (cached && now - cached.fetchedAt < CACHE_TTL_MS) {
      parser = cached.parser;
    } else {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 6000);

        const res = await fetch(robotsUrl, {
          signal: controller.signal,
          headers: {
            'User-Agent': userAgent,
            Accept: 'text/plain',
          },
        });
        clearTimeout(timeout);

        if (res.ok) {
          const robotsTxt = await res.text();
          parser = robotsParser(robotsUrl, robotsTxt);
        } else {
          // If 404 or not found, robots.txt allows crawling by convention
          parser = null;
        }

        ROBOTS_CACHE.set(robotsUrl, {
          parser,
          fetchedAt: now,
        });
      } catch {
        // Network failure fetching robots.txt - fail open or use cached if available
        parser = cached?.parser ?? null;
      }
    }

    if (!parser) {
      return { allowed: true };
    }

    const allowed = parser.isAllowed(targetUrl, userAgent) ?? true;
    const crawlDelay = parser.getCrawlDelay(userAgent);

    return {
      allowed,
      reason: allowed ? undefined : `Blocked by website robots.txt rule for ${userAgent}`,
      crawlDelay: crawlDelay ? crawlDelay * 1000 : undefined,
    };
  } catch (err: unknown) {
    const error = err as Error;
    return { allowed: true, reason: `Robots check bypassed due to parse error: ${error.message}` };
  }
}
