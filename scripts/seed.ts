import { db } from '../lib/db';
import { hashPassword } from '../lib/auth';
import { computeAlertFingerprint } from '../lib/matching/deduplication';

async function seed() {
  console.log('Seeding Notice Watch database...');

  // 1. Create primary demo user
  const demoEmail = 'demo@noticewatch.local';
  let demoUser = await db.user.findUnique({ where: { email: demoEmail } });

  if (!demoUser) {
    const passwordHash = await hashPassword('Password123!');
    demoUser = await db.user.create({
      data: {
        email: demoEmail,
        name: 'Alex Taylor',
        passwordHash,
        preferences: {
          create: {
            emailEnabled: true,
            inAppEnabled: true,
            pushEnabled: false,
            digestMode: 'IMMEDIATE',
            quietHoursEnabled: true,
            quietHoursStart: '22:00',
            quietHoursEnd: '08:00',
            quietHoursTimezone: 'UTC',
            semanticMatchingEnabled: true,
            minRelevanceScore: 0.7,
          },
        },
      },
    });
    console.log(`Created demo user: ${demoEmail} (Password: Password123!)`);
  } else {
    console.log(`Demo user ${demoEmail} already exists`);
  }

  // 2. Create isolated second user for privacy/multi-tenant verification
  const testEmail = 'sarah@noticewatch.local';
  let testUser = await db.user.findUnique({ where: { email: testEmail } });
  if (!testUser) {
    const passwordHash = await hashPassword('Password123!');
    testUser = await db.user.create({
      data: {
        email: testEmail,
        name: 'Sarah Connor',
        passwordHash,
        preferences: {
          create: {
            emailEnabled: true,
            inAppEnabled: true,
            quietHoursEnabled: false,
            semanticMatchingEnabled: false,
          },
        },
      },
    });
    console.log(`Created second test user for workspace isolation: ${testEmail}`);
  }

  // 3. Create sample watches for demo user
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  const watch1Url = `${appUrl}/api/demo-sources?site=university`;
  let watch1 = await db.watch.findFirst({
    where: { userId: demoUser.id, startingUrl: watch1Url },
  });

  if (!watch1) {
    watch1 = await db.watch.create({
      data: {
        userId: demoUser.id,
        name: 'University Exam & Research Notices',
        startingUrl: watch1Url,
        normalizedDomain: new URL(watch1Url).hostname,
        trackingMode: 'SINGLE_PAGE',
        keywords: 'internship, scholarship, exam, admit card',
        interestDescription: 'Academic research internships and merit scholarships for undergraduate engineering students',
        checkFrequency: 'HOURLY',
        isPaused: false,
        nextCheckAt: new Date(),
      },
    });
    console.log(`Created Watch 1: ${watch1.name}`);
  }

  const watch2Url = `${appUrl}/api/demo-sources?site=techcareers`;
  let watch2 = await db.watch.findFirst({
    where: { userId: demoUser.id, startingUrl: watch2Url },
  });

  if (!watch2) {
    watch2 = await db.watch.create({
      data: {
        userId: demoUser.id,
        name: 'Tech Careers & Internships 2027',
        startingUrl: watch2Url,
        normalizedDomain: new URL(watch2Url).hostname,
        trackingMode: 'DOMAIN',
        keywords: 'software internship, graduate trainee, swe intern',
        interestDescription: 'software engineering internships for 2027 graduates in India',
        checkFrequency: 'SIX_HOURLY',
        isPaused: false,
        nextCheckAt: new Date(),
      },
    });
    console.log(`Created Watch 2: ${watch2.name}`);
  }

  // 4. Create initial alerts for demo user
  const initialAlerts = [
    {
      watchId: watch1.id,
      title: 'Notification: B.Tech Summer Research & Engineering Internship 2027',
      sourceUrl: watch1Url,
      matchedKeyword: 'internship',
      relevanceReason: 'Exact keyword match for "internship"',
      relevanceScore: 1.0,
      matchType: 'KEYWORD',
      excerpt:
        'Applications are invited for the prestigious Summer Research Internship 2027. Role: Software Research Intern. Eligibility: B.Tech 3rd and 2nd year students with CGPA >= 7.5. Stipend: $1,200/month. Deadline: December 20, 2026.',
      deadlineDate: new Date('2026-12-20T23:59:59Z'),
      structuredData: JSON.stringify({
        roleOrExam: 'Software Research Intern',
        eligibility: 'B.Tech 3rd and 2nd year with CGPA >= 7.5',
        deadline: 'December 20, 2026',
        location: 'Campus Tech Center & Remote',
        stipendOrSalary: '$1,200/month',
        applicationLink: watch1Url,
        relevanceScore: 0.95,
        aiExplanation: 'Matches student eligibility for undergraduate summer engineering internship.',
      }),
    },
    {
      watchId: watch2.id,
      title: 'SDE Intern (Software Development Intern) - Summer 2027',
      sourceUrl: watch2Url,
      matchedKeyword: 'SDE Intern',
      relevanceReason:
        'Semantic match: detected "SDE Intern" which relates to your watch keyword "software internship"',
      relevanceScore: 0.9,
      matchType: 'SEMANTIC_KEYWORD',
      excerpt:
        'Nexus Labs is hiring Software Engineering Interns (SWE Intern) for our core infrastructure team. Role: Software Developer Intern. Location: Bengaluru, India / Hybrid. Eligibility: Students graduating in 2027 or 2026.',
      deadlineDate: new Date('2026-12-25T23:59:59Z'),
      structuredData: JSON.stringify({
        roleOrExam: 'Software Developer Intern',
        eligibility: 'Graduating in 2027 or 2026',
        deadline: '25 December 2026',
        location: 'Bengaluru, India / Hybrid',
        stipendOrSalary: '$1,500/month',
        applicationLink: watch2Url,
        relevanceScore: 0.98,
        aiExplanation:
          'Direct semantic match for 2027 graduation batch software engineering internship.',
      }),
    },
  ];

  for (const item of initialAlerts) {
    const fingerprint = computeAlertFingerprint(
      demoUser.id,
      item.watchId,
      item.sourceUrl,
      item.matchedKeyword,
      item.excerpt
    );

    const exists = await db.alert.findUnique({
      where: {
        userId_fingerprint: {
          userId: demoUser.id,
          fingerprint,
        },
      },
    });

    if (!exists) {
      const alert = await db.alert.create({
        data: {
          userId: demoUser.id,
          ...item,
          fingerprint,
          isRead: false,
        },
      });

      // Also create a saved opportunity
      await db.savedOpportunity.create({
        data: {
          userId: demoUser.id,
          alertId: alert.id,
          title: item.title,
          organization: 'Nexus Labs / Tech Center',
          sourceUrl: item.sourceUrl,
          stage: 'SAVED',
          deadlineDate: item.deadlineDate,
          notes: 'High priority summer internship match. Need to prepare resume.',
        },
      });
    }
  }

  // 5. Seed initial change logs
  await db.watchChangeLog.create({
    data: {
      watchId: watch1.id,
      status: 'SUCCESS',
      pagesScanned: 1,
      matchesFound: 1,
      durationMs: 420,
    },
  });

  console.log('Seeding completed successfully!');
}

seed()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
