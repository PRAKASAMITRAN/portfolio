import { NextResponse } from 'next/server';
import { readResumePdf } from '@/lib/portfolio-store';

export async function GET() {
  const pdf = await readResumePdf();
  if (!pdf) {
    return NextResponse.json(
      { error: 'No uploaded resume PDF found.' },
      { status: 404 }
    );
  }

  const buffer = Buffer.from(pdf.dataBase64, 'base64');
  const safeName = pdf.filename.replace(/["\r\n]/g, '');

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="${safeName}"`,
      'Cache-Control': 'no-store',
    },
  });
}
