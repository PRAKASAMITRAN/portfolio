import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { executeWatchScan } from '@/lib/worker/crawler-worker';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  // Strict ownership check
  const watch = await db.watch.findFirst({
    where: { id, userId: session.userId },
  });

  if (!watch) {
    return NextResponse.json({ error: 'Watch not found' }, { status: 404 });
  }

  try {
    const scanResult = await executeWatchScan(watch.id, { forceRefresh: true });

    return NextResponse.json({
      success: true,
      message: `Scan finished: ${scanResult.pagesScanned} pages checked, ${scanResult.newAlertsCreated} new alerts found.`,
      result: scanResult,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
