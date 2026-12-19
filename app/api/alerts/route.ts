import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { Prisma } from '@prisma/client';

export async function GET(request: NextRequest) {
  const session = await getSessionUser(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const isReadParam = searchParams.get('isRead');
  const statusParam = searchParams.get('status');
  const watchIdParam = searchParams.get('watchId');
  const keywordParam = searchParams.get('keyword');
  const searchParam = searchParams.get('search');
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '25', 10);
  const skip = (page - 1) * limit;

  const whereClause: Prisma.AlertWhereInput = {
    userId: session.userId, // Multi-tenant private workspace
  };

  if (isReadParam !== null && isReadParam !== undefined && isReadParam !== '') {
    whereClause.isRead = isReadParam === 'true';
  }

  if (statusParam && statusParam !== 'ALL') {
    whereClause.status = statusParam;
  }

  if (watchIdParam && watchIdParam !== 'ALL') {
    whereClause.watchId = watchIdParam;
  }

  if (keywordParam && keywordParam !== 'ALL') {
    whereClause.matchedKeyword = {
      contains: keywordParam,
    };
  }

  if (searchParam && searchParam.trim()) {
    const q = searchParam.trim();
    whereClause.OR = [
      { title: { contains: q } },
      { excerpt: { contains: q } },
      { matchedKeyword: { contains: q } },
      { relevanceReason: { contains: q } },
    ];
  }

  const [alerts, totalCount, unreadCount] = await Promise.all([
    db.alert.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
      include: {
        watch: {
          select: { id: true, name: true, startingUrl: true },
        },
      },
    }),
    db.alert.count({ where: whereClause }),
    db.alert.count({ where: { userId: session.userId, isRead: false } }),
  ]);

  return NextResponse.json({
    alerts,
    pagination: {
      page,
      limit,
      totalCount,
      totalPages: Math.ceil(totalCount / limit),
      unreadCount,
    },
  });
}

/**
 * PATCH: Batch mark all unread alerts as read
 */
export async function PATCH(request: NextRequest) {
  const session = await getSessionUser(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (body.action === 'mark_all_read') {
      await db.alert.updateMany({
        where: { userId: session.userId, isRead: false },
        data: { isRead: true },
      });

      return NextResponse.json({
        success: true,
        message: 'All alerts marked as read',
      });
    }

    return NextResponse.json({ error: 'Unsupported batch action' }, { status: 400 });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
