import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getRepository } from '@/lib/db/repository';
import { requireAuthError } from '@/lib/permissions';

const UPLOAD_DIR = path.resolve(process.cwd(), 'storage', 'uploads');
const SAFE_FILENAME_RE = /^[a-zA-Z0-9._-]+$/;

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return requireAuthError();

  const { filename } = await context.params;
  if (
    !filename ||
    filename.includes('..') ||
    filename.includes('/') ||
    filename.includes('\\') ||
    filename.includes('\0') ||
    !SAFE_FILENAME_RE.test(filename)
  ) {
    return NextResponse.json({ error: 'Invalid filename.' }, { status: 400 });
  }

  const safe = path.basename(filename);
  const fullPath = path.resolve(UPLOAD_DIR, safe);
  if (!fullPath.startsWith(UPLOAD_DIR + path.sep)) {
    return NextResponse.json({ error: 'Invalid file path.' }, { status: 400 });
  }

  const repo = getRepository();
  const record = await repo.getUploadedFileByStoragePath(safe);
  const isAdmin = user.role === 'admin' || user.role === 'super_admin';

  if (!record) {
    return NextResponse.json({ error: 'File not found.' }, { status: 404 });
  }

  if (!isAdmin && record.userId !== user.id) {
    return NextResponse.json(
      { error: 'You do not have permission to access this file.' },
      { status: 403 }
    );
  }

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
  const headers: Record<string, string> = {
    'Content-Type': mime,
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  };
  if (ext === '.svg') {
    headers['Content-Security-Policy'] = "sandbox; default-src 'none'";
  }

  return new NextResponse(bytes, { headers });
}
