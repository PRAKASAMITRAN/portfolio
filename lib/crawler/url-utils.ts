/**
 * URL Utilities and strict boundary enforcement for Notice Watch.
 * Rule: NEVER crawl the open web. Only crawl user-specified URL or same-domain pages.
 */

export function normalizeUrl(rawUrl: string): string {
  try {
    const url = new URL(rawUrl.trim());
    // Strip common tracking and ad query parameters
    const searchParams = new URLSearchParams(url.search);
    const trackingParams = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_term',
      'utm_content',
      'fbclid',
      'gclid',
      'gclsrc',
      'dclid',
      'zanpid',
      'msclkid',
      'mc_cid',
      'mc_eid',
      'ad_id',
      'campaign_id',
      'ref',
      '_ga',
      '_gl',
    ];
    trackingParams.forEach((param) => searchParams.delete(param));

    url.search = searchParams.toString();
    url.hash = ''; // Remove fragment

    // Normalize trailing slash for root paths
    if (url.pathname === '') {
      url.pathname = '/';
    }

    return url.toString();
  } catch {
    return rawUrl.trim();
  }
}

export function extractHostname(rawUrl: string): string {
  try {
    const url = new URL(rawUrl);
    return url.hostname.toLowerCase();
  } catch {
    return '';
  }
}

/**
 * Validates that candidateUrl belongs strictly to the same domain as baseUrl.
 * Subdomains of the same registrable host or exact hostname matches are enforced.
 */
export function isSameDomain(candidateUrl: string, baseUrl: string): boolean {
  try {
    const candidateHost = new URL(candidateUrl).hostname.toLowerCase();
    const baseHost = new URL(baseUrl).hostname.toLowerCase();

    // Exact match: careers.example.com === careers.example.com
    if (candidateHost === baseHost) {
      return true;
    }

    // Check if candidate is subdomain of base, or vice-versa
    // e.g. base: example.com, candidate: jobs.example.com
    if (candidateHost.endsWith('.' + baseHost)) {
      return true;
    }
    if (baseHost.endsWith('.' + candidateHost)) {
      return true;
    }

    return false;
  } catch {
    return false;
  }
}

/**
 * Resolves a relative or absolute href into a normalized full URL,
 * or returns null if it points outside or is an invalid scheme (e.g. mailto:, javascript:, tel:).
 */
export function resolveUrl(href: string, baseUrl: string): string | null {
  if (!href) return null;
  const cleanHref = href.trim();

  // Ignore non-http links
  if (
    cleanHref.startsWith('javascript:') ||
    cleanHref.startsWith('mailto:') ||
    cleanHref.startsWith('tel:') ||
    cleanHref.startsWith('#') ||
    cleanHref.startsWith('data:')
  ) {
    return null;
  }

  try {
    const resolved = new URL(cleanHref, baseUrl);
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
      return null;
    }
    return normalizeUrl(resolved.toString());
  } catch {
    return null;
  }
}

/**
 * Checks if a URL looks like a direct document/PDF or RSS feed
 */
export function isPdfUrl(url: string): boolean {
  try {
    const pathname = new URL(url).pathname.toLowerCase();
    return pathname.endsWith('.pdf');
  } catch {
    return false;
  }
}

export function isRssUrl(url: string): boolean {
  try {
    const pathname = new URL(url).pathname.toLowerCase();
    return (
      pathname.endsWith('.rss') ||
      pathname.endsWith('.xml') ||
      pathname.endsWith('/feed') ||
      pathname.endsWith('/rss') ||
      pathname.endsWith('/atom')
    );
  } catch {
    return false;
  }
}

/**
 * Detects bloatware, tracking, social share, static asset, or authentication loop URLs.
 */
export function isBloatwareLink(url: string): boolean {
  try {
    const parsed = new URL(url);
    const lowerPath = parsed.pathname.toLowerCase();
    const full = url.toLowerCase();

    // Static asset extensions that do not contain notice text
    if (/\.(css|js|png|jpg|jpeg|gif|webp|svg|ico|woff|woff2|ttf|eot|mp4|mp3|avi|zip|tar|gz)$/i.test(lowerPath)) {
      return true;
    }

    // Social share links and authentication loops
    const bloatPatterns = [
      'share=',
      'share.php',
      'sharer.php',
      'twitter.com/intent',
      'facebook.com/sharer',
      'linkedin.com/sharing',
      'pinterest.com/pin',
      '/wp-login',
      '/login',
      '/signin',
      '/logout',
      '/signout',
      '/register',
      '/signup',
      'wp-json',
      '/xmlrpc.php',
      'action=print',
    ];

    if (bloatPatterns.some((pattern) => full.includes(pattern))) {
      return true;
    }

    return false;
  } catch {
    return true;
  }
}
