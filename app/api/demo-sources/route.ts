import { NextRequest, NextResponse } from 'next/server';

// In-memory store for dynamic mock notices so users can add or modify notices in the UI and test live detection
const MOCK_NOTICES_DB: Record<string, Array<{ id: string; title: string; content: string; date: string }>> = {
  university: [
    {
      id: 'u-1',
      title: 'Notification: B.Tech Summer Research & Engineering Internship 2027',
      content:
        'Applications are invited for the prestigious Summer Research Internship 2027. Role: Software Research Intern. Eligibility: B.Tech 3rd and 2nd year students with CGPA >= 7.5. Stipend: $1,200/month. Location: Campus Tech Center & Remote. Deadline: December 20, 2026. Submit your application form via the student portal before closing date.',
      date: '2026-11-14',
    },
    {
      id: 'u-2',
      title: 'Merit Scholarship and Higher Education Grant 2026-2027',
      content:
        'The University Endowment Board announces the National Merit Scholarship for eligible postgraduate and undergraduate students. Tuition assistance and grant up to $5,000 per academic year. Eligibility: Full-time enrolled students. Apply by: 15 January 2027.',
      date: '2026-11-10',
    },
    {
      id: 'u-3',
      title: 'End-Semester Examination Schedule and Hall Ticket Release',
      content:
        'All undergraduate students are hereby notified that the final semester examination will commence from December 5, 2026. Hall ticket download and exam center details are now accessible on the exam portal.',
      date: '2026-11-12',
    },
  ],
  techcareers: [
    {
      id: 't-1',
      title: 'SDE Intern (Software Development Intern) - Summer 2027',
      content:
        'Nexus Labs is hiring Software Engineering Interns (SWE Intern) for our core infrastructure team. Role: Software Developer Intern. Location: Bengaluru, India / Hybrid. Eligibility: Students graduating in 2027 or 2026. Stipend: $1,500/month. Deadline: 25 December 2026. Apply before the closing date.',
      date: '2026-11-15',
    },
    {
      id: 't-2',
      title: 'Graduate Trainee - Full Stack Web Systems',
      content:
        'We have 15 open positions for Graduate Engineer Trainee in backend systems (Node.js, TypeScript, PostgreSQL). Location: Remote. Salary: $65,000/year. Closing date: January 10, 2027.',
      date: '2026-11-08',
    },
  ],
};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const site = searchParams.get('site') || 'university';
  const page = searchParams.get('page') || 'index';
  const format = searchParams.get('format') || 'html';

  const notices = MOCK_NOTICES_DB[site] || MOCK_NOTICES_DB.university;

  if (format === 'json') {
    return NextResponse.json({ site, page, notices });
  }

  // Generate mock HTML page with real HTML structure, meta tags, and internal links
  const siteTitle =
    site === 'techcareers'
      ? 'Nexus Labs — Official Careers & Opportunities Portal'
      : 'State Institute of Technology — Public Notices & Academic Bulletin';

  const baseUrl = new URL(request.url).origin;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${siteTitle}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta property="og:title" content="${siteTitle}" />
  <meta property="article:published_time" content="2026-11-15T08:00:00Z" />
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 40px auto; max-width: 800px; line-height: 1.6; color: #333; padding: 0 20px; }
    header { border-bottom: 2px solid #2563eb; padding-bottom: 16px; margin-bottom: 24px; }
    h1 { color: #1e3a8a; margin: 0; font-size: 26px; }
    nav a { margin-right: 16px; color: #2563eb; text-decoration: none; font-weight: 500; font-size: 14px; }
    .notice-card { border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin-bottom: 20px; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.05); }
    .notice-title { margin-top: 0; color: #0f172a; font-size: 18px; }
    .notice-date { font-size: 12px; color: #64748b; margin-bottom: 8px; }
    .badge { display: inline-block; background: #dbeafe; color: #1e40af; font-size: 11px; padding: 2px 8px; border-radius: 4px; font-weight: 600; }
    footer { border-top: 1px solid #e2e8f0; margin-top: 40px; padding-top: 16px; font-size: 12px; color: #94a3b8; }
  </style>
</head>
<body>
  <header>
    <span class="badge">Official Public Bulletin</span>
    <h1>${siteTitle}</h1>
    <nav style="margin-top: 12px;">
      <a href="${baseUrl}/api/demo-sources?site=${site}&page=index">All Notices</a>
      <a href="${baseUrl}/api/demo-sources?site=${site}&page=internships">Internships</a>
      <a href="${baseUrl}/api/demo-sources?site=${site}&page=scholarships">Scholarships</a>
      <a href="${baseUrl}/api/demo-sources?site=${site}&page=archive">Archive</a>
    </nav>
  </header>

  <main>
    <p style="color: #64748b; font-size: 14px;">Showing current public opportunities and official circulars:</p>
    ${notices
      .map(
        (n) => `
      <article class="notice-card">
        <div class="notice-date">Published on ${n.date}</div>
        <h2 class="notice-title">${n.title}</h2>
        <p>${n.content}</p>
      </article>`
      )
      .join('')}
  </main>

  <footer>
    <p>Notice Watch Compliant Demo Website. Robots.txt: Allowed. Crawl-delay: 1s.</p>
  </footer>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}

/**
 * POST: Allows the user or test runner to inject a new notice on the fly
 * to test live detection and alert triggering without leaving the app!
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const site = body.site || 'university';
    const { title, content } = body;

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content required' }, { status: 400 });
    }

    if (!MOCK_NOTICES_DB[site]) {
      MOCK_NOTICES_DB[site] = [];
    }

    const newNotice = {
      id: `${site}-${Date.now()}`,
      title,
      content,
      date: new Date().toISOString().split('T')[0],
    };

    MOCK_NOTICES_DB[site].unshift(newNotice);

    return NextResponse.json({
      success: true,
      message: 'New public notice published to mock portal!',
      notice: newNotice,
    });
  } catch {
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
  }
}
