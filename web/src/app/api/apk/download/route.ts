import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';

export async function GET() {
  const apkPath = path.join(process.cwd(), 'storage', 'apk', 'ai-video-mastery-release.apk');

  if (!fs.existsSync(apkPath)) {
    return NextResponse.json(
      {
        available: false,
        code: 'APK_BUILD_REQUIRED',
        message:
          'APK Build Coming Soon — Contact Senura Milshan on Business WhatsApp (0712480526) or senuradigital@gmail.com for early access, or place the signed APK at web/storage/apk/ai-video-mastery-release.apk.',
        buildGuidePath: 'docs/ANDROID_APK_BUILD_GUIDE.md',
      },
      { status: 404 }
    );
  }

  const stat = fs.statSync(apkPath);
  const buffer = fs.readFileSync(apkPath);
  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/vnd.android.package-archive',
      'Content-Disposition': 'attachment; filename="AI-Video-Mastery-v1.0.0.apk"',
      'Content-Length': String(stat.size),
    },
  });
}
