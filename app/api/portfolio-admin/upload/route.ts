import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { isAdminAuthenticated } from '@/lib/admin-auth';

const ALLOWED_TYPES = new Map<string, string>([
  ['image/png', 'png'],
  ['image/jpeg', 'jpg'],
  ['image/webp', 'webp'],
  ['image/svg+xml', 'svg'],
]);

const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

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
        { error: 'No image file provided.' },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES.get(file.type);
    if (!ext) {
      return NextResponse.json(
        { error: 'Unsupported format. Please upload PNG, JPG, WEBP, or SVG.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'Image must be 2 MB or smaller.' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const safeStem = file.name
      .replace(/\.[^.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 32) || 'badge';
    const filename = `${safeStem}-${Date.now()}.${ext}`;

    try {
      const badgesDir = path.join(process.cwd(), 'public', 'badges');
      await mkdir(badgesDir, { recursive: true });
      await writeFile(path.join(badgesDir, filename), buffer);
      return NextResponse.json({ url: `/badges/${filename}`, storage: 'disk' });
    } catch {
      // Read-only serverless filesystem fallback (e.g. Vercel): return inline data URL
      const base64 = buffer.toString('base64');
      return NextResponse.json({
        url: `data:${file.type};base64,${base64}`,
        storage: 'inline',
      });
    }
  } catch {
    return NextResponse.json(
      { error: 'Failed to process badge upload.' },
      { status: 500 }
    );
  }
}
