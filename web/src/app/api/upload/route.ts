import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getRepository } from '@/lib/db/repository';
import { getSupabaseAdminClient, isSupabaseConfigured } from '@/lib/supabase/config';
import { requireAuthError } from '@/lib/permissions';

const UPLOAD_DIR = path.join(process.cwd(), 'storage', 'uploads');
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15MB
const ALLOWED_MIME_TO_EXT: Record<string, string[]> = {
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/webp': ['.webp'],
  'image/svg+xml': ['.svg'],
  'application/pdf': ['.pdf'],
  'video/mp4': ['.mp4'],
};

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return requireAuthError();

  const formData = await req.formData();
  const file = formData.get('file');
  const rawPurpose = String(formData.get('purpose') || 'reference');
  const purpose = ['logo', 'reference', 'deliverable', 'general'].includes(rawPurpose)
    ? rawPurpose
    : 'reference';

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'Please select a file to upload.' }, { status: 400 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: 'File exceeds the 15 MB size limit.' }, { status: 400 });
  }
  const allowedExts = ALLOWED_MIME_TO_EXT[file.type];
  if (!allowedExts) {
    return NextResponse.json(
      { error: 'Supported file types: images (PNG/JPG/WebP/SVG), PDF, or MP4.' },
      { status: 400 }
    );
  }

  const rawExt = path.extname(file.name).toLowerCase();
  const ext = allowedExts.includes(rawExt) ? rawExt : allowedExts[0];
  const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const repo = getRepository();

  if (isSupabaseConfigured()) {
    const sb = getSupabaseAdminClient();
    if (sb) {
      const storagePath = `${user.id}/${safeName}`;
      const { error } = await sb.storage.from('uploads').upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });
      if (!error) {
        const { data: signed } = await sb.storage
          .from('uploads')
          .createSignedUrl(storagePath, 60 * 60 * 24 * 30);
        const publicUrl = signed?.signedUrl || `/api/files/${safeName}`;
        const saved = await repo.saveUploadedFileRecord({
          userId: user.id,
          fileName: file.name,
          mimeType: file.type,
          sizeBytes: file.size,
          bucket: 'uploads',
          storagePath,
          publicUrl,
          purpose,
        });
        return NextResponse.json({ file: saved }, { status: 201 });
      }
    }
  }

  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
  const destPath = path.join(UPLOAD_DIR, safeName);
  fs.writeFileSync(destPath, buffer);

  const saved = await repo.saveUploadedFileRecord({
    userId: user.id,
    fileName: file.name,
    mimeType: file.type,
    sizeBytes: file.size,
    bucket: 'local-uploads',
    storagePath: safeName,
    publicUrl: `/api/files/${safeName}`,
    purpose,
  });

  return NextResponse.json({ file: saved }, { status: 201 });
}
