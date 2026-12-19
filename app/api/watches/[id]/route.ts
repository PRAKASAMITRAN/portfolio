import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { extractHostname, normalizeUrl } from '@/lib/crawler/url-utils';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  const watch = await db.watch.findFirst({
    where: {
      id,
      userId: session.userId, // Multi-tenant isolation: strictly enforce ownership
    },
    include: {
      changeLogs: {
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
      _count: {
        select: { alerts: true },
      },
    },
  });

  if (!watch) {
    return NextResponse.json({ error: 'Watch not found' }, { status: 404 });
  }

  return NextResponse.json({ watch });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  // Verify ownership
  const existing = await db.watch.findFirst({
    where: { id, userId: session.userId },
  });

  if (!existing) {
    return NextResponse.json({ error: 'Watch not found' }, { status: 404 });
  }

  try {
    const body = await request.json();
    const updateData: Record<string, unknown> = {};

    if (body.name !== undefined) updateData.name = body.name.trim();
    if (body.keywords !== undefined) updateData.keywords = body.keywords.trim();
    if (body.interestDescription !== undefined) updateData.interestDescription = body.interestDescription?.trim() || null;
    if (body.isPaused !== undefined) updateData.isPaused = Boolean(body.isPaused);
    if (body.checkFrequency !== undefined) updateData.checkFrequency = body.checkFrequency;
    if (body.trackingMode !== undefined) updateData.trackingMode = body.trackingMode;

    if (body.startingUrl !== undefined) {
      const cleanUrl = normalizeUrl(body.startingUrl);
      updateData.startingUrl = cleanUrl;
      updateData.normalizedDomain = extractHostname(cleanUrl);
    }

    const updated = await db.watch.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: 'Watch updated successfully',
      watch: updated,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  // Verify ownership before deleting
  const existing = await db.watch.findFirst({
    where: { id, userId: session.userId },
  });

  if (!existing) {
    return NextResponse.json({ error: 'Watch not found' }, { status: 404 });
  }

  await db.watch.delete({
    where: { id },
  });

  return NextResponse.json({
    success: true,
    message: 'Watch deleted successfully',
  });
}
