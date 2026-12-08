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
          'Release APK binary has not been compiled in this server environment because Flutter & Android SDK are not installed here. Build and sign the APK from android_app/ using the included release guide, then place it at web/storage/apk/ai-video-mastery-release.apk (or update apk_url in Admin → App Versions).',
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
