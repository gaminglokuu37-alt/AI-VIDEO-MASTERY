import fs from 'node:fs';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { getRepository } from '@/lib/db/repository';

export async function GET(req: NextRequest) {
  const repo = getRepository();
  const [latest, versions] = await Promise.all([
    repo.getLatestActiveAppVersion(),
    repo.listAppVersions(),
  ]);

  const currentCodeParam = req.nextUrl.searchParams.get('currentCode');
  const currentCode = currentCodeParam ? Number.parseInt(currentCodeParam, 10) : 0;

  const apkFilePath = path.join(process.cwd(), 'storage', 'apk', 'ai-video-mastery-release.apk');
  const apkBuilt = fs.existsSync(apkFilePath);

  return NextResponse.json({
    latest,
    versions,
    apkBuilt,
    updateAvailable: latest ? currentCode > 0 && latest.versionCode > currentCode : false,
    forceUpdate: latest ? currentCode > 0 && currentCode < latest.minSupportedCode : false,
  });
}
