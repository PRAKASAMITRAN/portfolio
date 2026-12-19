import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  const session = await getSessionUser(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const stage = searchParams.get('stage');

  const whereClause: { userId: string; stage?: string } = {
    userId: session.userId,
  };
  if (stage && stage !== 'ALL') {
    whereClause.stage = stage;
  }

  const opportunities = await db.savedOpportunity.findMany({
    where: whereClause,
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ opportunities });
}

export async function POST(request: NextRequest) {
  const session = await getSessionUser(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { title, organization, sourceUrl, stage, notes, deadlineDate } = body;

    if (!title || !sourceUrl) {
      return NextResponse.json({ error: 'Title and source URL are required' }, { status: 400 });
    }

    const opportunity = await db.savedOpportunity.create({
      data: {
        userId: session.userId,
        title: title.trim(),
        organization: organization?.trim() || null,
        sourceUrl: sourceUrl.trim(),
        stage: stage || 'SAVED',
        notes: notes?.trim() || null,
        deadlineDate: deadlineDate ? new Date(deadlineDate) : null,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Opportunity tracked successfully',
      opportunity,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
