import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { db } from '@/lib/db';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;

  const existing = await db.alert.findFirst({
    where: { id, userId: session.userId },
  });

  if (!existing) {
    return NextResponse.json({ error: 'Alert not found' }, { status: 404 });
  }

  try {
    const body = await request.json();
    const updateData: Record<string, unknown> = {};

    if (body.isRead !== undefined) updateData.isRead = Boolean(body.isRead);
    if (body.isDismissed !== undefined) updateData.isDismissed = Boolean(body.isDismissed);
    if (body.status !== undefined) updateData.status = body.status;
    if (body.userFeedback !== undefined) updateData.userFeedback = body.userFeedback;

    const updated = await db.alert.update({
      where: { id },
      data: updateData,
    });

    // If marked as SAVED or APPLIED, ensure a SavedOpportunity record exists
    if (body.status === 'SAVED' || body.status === 'APPLIED') {
      const oppStage = body.status === 'APPLIED' ? 'APPLIED' : 'SAVED';

      const existingOpp = await db.savedOpportunity.findFirst({
        where: { userId: session.userId, alertId: id },
      });

      if (!existingOpp) {
        await db.savedOpportunity.create({
          data: {
            userId: session.userId,
            alertId: id,
            title: updated.title,
            sourceUrl: updated.sourceUrl,
            stage: oppStage,
            deadlineDate: updated.deadlineDate,
            notes: `Saved from alert (${updated.matchedKeyword})`,
          },
        });
      } else {
        await db.savedOpportunity.update({
          where: { id: existingOpp.id },
          data: { stage: oppStage },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Alert updated successfully',
      alert: updated,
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

  const existing = await db.alert.findFirst({
    where: { id, userId: session.userId },
  });

  if (!existing) {
    return NextResponse.json({ error: 'Alert not found' }, { status: 404 });
  }

  await db.alert.delete({
    where: { id },
  });

  return NextResponse.json({
    success: true,
    message: 'Alert deleted successfully',
  });
}
