import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { readPortfolioData, writePortfolioData } from '@/lib/portfolio-store';
import type { PortfolioData } from '@/lib/portfolio-types';

export async function GET() {
  const data = await readPortfolioData();
  return NextResponse.json(data, {
    headers: {
      'Cache-Control': 'no-store',
    },
  });
}

export async function PUT(request: Request) {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    return NextResponse.json(
      { error: 'Unauthorized: admin login required to modify portfolio.' },
      { status: 401 }
    );
  }

  try {
    const body = (await request.json()) as PortfolioData;
    if (!body || typeof body !== 'object' || !body.profile?.name) {
      return NextResponse.json(
        { error: 'Invalid portfolio payload.' },
        { status: 400 }
      );
    }

    const saved = await writePortfolioData(body);
    revalidatePath('/');
    revalidatePath('/projects/[slug]', 'page');

    return NextResponse.json({ ok: true, data: saved });
  } catch {
    return NextResponse.json(
      { error: 'Failed to save portfolio content.' },
      { status: 500 }
    );
  }
}
