import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { runPendingWatchesScan } from '@/lib/worker/crawler-worker';

export async function POST(request: NextRequest) {
  // Allow authorization either via WORKER_SECRET Bearer token or authenticated user session
  const authHeader = request.headers.get('Authorization');
  const workerSecret = process.env.WORKER_SECRET || 'notice_watch_worker_token_secret_89234';

  let isAuthorized = false;

  if (authHeader && authHeader === `Bearer ${workerSecret}`) {
    isAuthorized = true;
  } else {
    const session = await getSessionUser(request);
    if (session) {
      isAuthorized = true;
    }
  }

  if (!isAuthorized) {
    return NextResponse.json({ error: 'Unauthorized worker invocation' }, { status: 401 });
  }

  try {
    const results = await runPendingWatchesScan(25);

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      watchesProcessed: results.length,
      results,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
