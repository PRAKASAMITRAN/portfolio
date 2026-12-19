import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  const session = await getSessionUser(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let prefs = await db.notificationPreference.findUnique({
    where: { userId: session.userId },
  });

  if (!prefs) {
    prefs = await db.notificationPreference.create({
      data: { userId: session.userId },
    });
  }

  const user = await db.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  return NextResponse.json({
    user,
    preferences: prefs,
  });
}

export async function PUT(request: NextRequest) {
  const session = await getSessionUser(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      name,
      emailEnabled,
      inAppEnabled,
      pushEnabled,
      digestMode,
      quietHoursEnabled,
      quietHoursStart,
      quietHoursEnd,
      quietHoursTimezone,
      semanticMatchingEnabled,
      minRelevanceScore,
    } = body;

    if (name && name.trim()) {
      await db.user.update({
        where: { id: session.userId },
        data: { name: name.trim() },
      });
    }

    const updatedPrefs = await db.notificationPreference.upsert({
      where: { userId: session.userId },
      create: {
        userId: session.userId,
        emailEnabled: emailEnabled ?? true,
        inAppEnabled: inAppEnabled ?? true,
        pushEnabled: pushEnabled ?? false,
        digestMode: digestMode || 'IMMEDIATE',
        quietHoursEnabled: quietHoursEnabled ?? false,
        quietHoursStart: quietHoursStart || '22:00',
        quietHoursEnd: quietHoursEnd || '08:00',
        quietHoursTimezone: quietHoursTimezone || 'UTC',
        semanticMatchingEnabled: semanticMatchingEnabled ?? false,
        minRelevanceScore: typeof minRelevanceScore === 'number' ? minRelevanceScore : 0.7,
      },
      update: {
        ...(emailEnabled !== undefined && { emailEnabled: Boolean(emailEnabled) }),
        ...(inAppEnabled !== undefined && { inAppEnabled: Boolean(inAppEnabled) }),
        ...(pushEnabled !== undefined && { pushEnabled: Boolean(pushEnabled) }),
        ...(digestMode !== undefined && { digestMode }),
        ...(quietHoursEnabled !== undefined && { quietHoursEnabled: Boolean(quietHoursEnabled) }),
        ...(quietHoursStart !== undefined && { quietHoursStart }),
        ...(quietHoursEnd !== undefined && { quietHoursEnd }),
        ...(quietHoursTimezone !== undefined && { quietHoursTimezone }),
        ...(semanticMatchingEnabled !== undefined && { semanticMatchingEnabled: Boolean(semanticMatchingEnabled) }),
        ...(minRelevanceScore !== undefined && { minRelevanceScore: Number(minRelevanceScore) }),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Preferences updated successfully',
      preferences: updatedPrefs,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
