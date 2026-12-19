import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { deleteResumePdf, writeResumePdf } from '@/lib/portfolio-store';

const MAX_PDF_BYTES = 4 * 1024 * 1024; // 4 MB

export async function POST(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: 'No PDF file provided.' },
        { status: 400 }
      );
    }

    const isPdf =
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      return NextResponse.json(
        { error: 'Please select a valid PDF (.pdf) file.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_PDF_BYTES) {
      return NextResponse.json(
        { error: 'Resume PDF must be 4 MB or smaller.' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const safeFilename =
      file.name.replace(/[^a-zA-Z0-9._-]+/g, '_').slice(0, 80) ||
      'Prakasa_Mitran_U_Resume.pdf';

    await writeResumePdf({
      filename: safeFilename,
      dataBase64: buffer.toString('base64'),
    });

    return NextResponse.json({
      url: `/api/resume?v=${Date.now()}`,
      filename: safeFilename,
    });
  } catch {
    return NextResponse.json(
      { error: 'Failed to upload resume PDF.' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await deleteResumePdf();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: 'Failed to remove resume PDF.' },
      { status: 500 }
    );
  }
}
