import { NextResponse } from 'next/server';
import { getRepository } from '@/lib/db/repository';

export async function GET() {
  const repo = getRepository();
  const [aiStatus, monetization, latestApp] = await Promise.all([
    repo.getAiProviderStatus(),
    repo.getMonetizationConfig(),
    repo.getLatestActiveAppVersion(),
  ]);

  return NextResponse.json({
    ok: true,
    brand: 'AI VIDEO MASTERY',
    tagline: 'Create Better. Create Smarter.',
    storageMode: repo.getStorageMode(),
    aiConfigured: aiStatus.apiKeyConfigured,
    aiProvider: aiStatus.provider,
    monetization: monetization.config,
    latestAppVersion: latestApp?.versionName || '1.0.0',
  });
}
