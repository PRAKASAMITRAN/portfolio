import Link from 'next/link';

export default function BotDisclosurePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8 sm:p-12">
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-xl">
            NW
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">NoticeWatchBot / 1.0</h1>
            <p className="text-sm text-slate-500">Opportunity & Public Notice Monitoring Agent</p>
          </div>
        </div>

        <section className="space-y-6 text-slate-700 leading-relaxed text-sm sm:text-base">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">What is NoticeWatchBot?</h2>
            <p>
              NoticeWatchBot is a polite, automated background checker used by individuals to monitor specific public
              webpages for internships, employment openings, scholarships, and examination notices.
            </p>
          </div>

          <div className="p-4 bg-blue-50 border-l-4 border-blue-600 rounded-r-md">
            <h3 className="text-sm font-semibold text-blue-900 mb-1">Strict Monitoring Boundary</h3>
            <p className="text-xs sm:text-sm text-blue-800">
              NoticeWatchBot <strong>never crawls or searches the whole internet</strong>. It only checks the exact public URLs
              or pages within a domain that a registered user has explicitly asked to track.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">Crawling & Compliance Standards</h2>
            <ul className="list-disc list-inside space-y-1.5 text-slate-600">
              <li>
                <strong>Robots.txt Compliance:</strong> We parse and strictly abide by your site&apos;s <code>robots.txt</code> rules
                and <code>Crawl-delay</code> directives.
              </li>
              <li>
                <strong>Shared Fetch Cache:</strong> If multiple users monitor the same public URL, our system fetches it only
                once per interval to minimize traffic to your server.
              </li>
              <li>
                <strong>Conditional Requests:</strong> We send <code>If-None-Match</code> (ETag) and <code>If-Modified-Since</code> headers
                to accept 304 Not Modified responses without downloading page bodies.
              </li>
              <li>
                <strong>Rate Limiting:</strong> Requests to a single host are throttled with polite delays (minimum 1 second apart).
              </li>
              <li>
                <strong>No Circumvention:</strong> We never bypass logins, paywalls, CAPTCHAs, or access controls.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-2">Contact & Opt-Out</h2>
            <p className="text-sm text-slate-600">
              If you are a webmaster and prefer that NoticeWatchBot does not visit your website, simply add the following
              directive to your <code>robots.txt</code>:
            </p>
            <pre className="mt-2 bg-slate-900 text-slate-100 p-3 rounded text-xs overflow-x-auto">
{`User-agent: NoticeWatchBot
Disallow: /`}
            </pre>
          </div>

          <div className="pt-6 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500">
            <span>Notice Watch — Built for private opportunity tracking</span>
            <Link href="/" className="text-blue-600 hover:underline font-medium">
              Return to Notice Watch &rarr;
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
