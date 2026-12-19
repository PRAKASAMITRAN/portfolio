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

  const existing = await db.savedOpportunity.findFirst({
    where: { id, userId: session.userId },
  });

  if (!existing) {
    return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 });
  }

  try {
    const body = await request.json();
    const updateData: Record<string, unknown> = {};

    if (body.stage !== undefined) updateData.stage = body.stage;
    if (body.notes !== undefined) updateData.notes = body.notes;
    if (body.organization !== undefined) updateData.organization = body.organization;
    if (body.title !== undefined) updateData.title = body.title;
    if (body.deadlineDate !== undefined) {
      updateData.deadlineDate = body.deadlineDate ? new Date(body.deadlineDate) : null;
    }

    const updated = await db.savedOpportunity.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: 'Opportunity updated successfully',
      opportunity: updated,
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

  const existing = await db.savedOpportunity.findFirst({
    where: { id, userId: session.userId },
  });

  if (!existing) {
    return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 });
  }

  await db.savedOpportunity.delete({
    where: { id },
  });

  return NextResponse.json({
    success: true,
    message: 'Opportunity removed successfully',
  });
}
