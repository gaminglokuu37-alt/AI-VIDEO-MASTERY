import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';

const UPLOAD_DIR = path.join(process.cwd(), 'storage', 'uploads');

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  const safe = path.basename(filename);
  const fullPath = path.join(UPLOAD_DIR, safe);

  if (!fs.existsSync(fullPath)) {
    return NextResponse.json({ error: 'File not found.' }, { status: 404 });
  }

  const ext = path.extname(safe).toLowerCase();
  const mime =
    ext === '.png'
      ? 'image/png'
      : ext === '.jpg' || ext === '.jpeg'
      ? 'image/jpeg'
      : ext === '.webp'
      ? 'image/webp'
      : ext === '.svg'
      ? 'image/svg+xml'
      : ext === '.pdf'
      ? 'application/pdf'
      : ext === '.mp4'
      ? 'video/mp4'
      : 'application/octet-stream';

  const bytes = fs.readFileSync(fullPath);
  return new NextResponse(bytes, {
    headers: {
      'Content-Type': mime,
      'Cache-Control': 'private, max-age=3600',
    },
  });
}
