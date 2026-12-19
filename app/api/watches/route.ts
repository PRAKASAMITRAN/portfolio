import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { extractHostname, normalizeUrl } from '@/lib/crawler/url-utils';

export async function GET(request: NextRequest) {
  const session = await getSessionUser(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const watches = await db.watch.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: {
          alerts: true,
        },
      },
      changeLogs: {
        orderBy: { createdAt: 'desc' },
        take: 3,
      },
    },
  });

  return NextResponse.json({
    watches: watches.map((w) => ({
      ...w,
      alertsCount: w._count.alerts,
    })),
  });
}

export async function POST(request: NextRequest) {
  const session = await getSessionUser(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, startingUrl, trackingMode, keywords, interestDescription, checkFrequency } = body;

    if (!name || !startingUrl || !keywords) {
      return NextResponse.json(
        { error: 'Watch name, starting URL, and at least one keyword are required' },
        { status: 400 }
      );
    }

    // Validate URL scheme
    try {
      const parsed = new URL(startingUrl.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return NextResponse.json(
          { error: 'Starting URL must begin with http:// or https://' },
          { status: 400 }
        );
      }
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    const cleanUrl = normalizeUrl(startingUrl);
    const domain = extractHostname(cleanUrl);

    const validTrackingMode = trackingMode === 'DOMAIN' ? 'DOMAIN' : 'SINGLE_PAGE';
    const validFrequency = ['HOURLY', 'SIX_HOURLY', 'DAILY'].includes(checkFrequency)
      ? checkFrequency
      : 'SIX_HOURLY';

    const watch = await db.watch.create({
      data: {
        userId: session.userId,
        name: name.trim(),
        startingUrl: cleanUrl,
        normalizedDomain: domain,
        trackingMode: validTrackingMode,
        keywords: typeof keywords === 'string' ? keywords.trim() : JSON.stringify(keywords),
        interestDescription: interestDescription?.trim() || null,
        checkFrequency: validFrequency,
        isPaused: false,
        nextCheckAt: new Date(), // Due immediately for initial scan
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Watch created successfully',
      watch,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
