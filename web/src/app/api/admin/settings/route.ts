import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getRepository } from '@/lib/db/repository';
import { enforceAdminAccess } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;
  const repo = getRepository();
  const [aiStatus, monetization, cmsContent] = await Promise.all([
    repo.getAiProviderStatus(),
    repo.getMonetizationConfig(),
    repo.getCmsContent(),
  ]);
  return NextResponse.json({ aiStatus, monetization, cmsContent });
}

const settingsSchema = z.object({
  aiProvider: z
    .object({
      provider: z.enum(['unconfigured', 'gemini', 'openai']),
      model: z.string().min(1),
      openaiBaseUrl: z.string().optional(),
      apiKey: z.string().optional(),
    })
    .optional(),
  monetization: z
    .object({
      subscriptionsEnabled: z.boolean().optional(),
      oneTimePaymentsEnabled: z.boolean().optional(),
      launchFreeAccess: z.boolean().optional(),
    })
    .optional(),
  cmsContent: z
    .object({
      heroTitle: z.string().optional(),
      heroSubtitle: z.string().optional(),
      announcementBanner: z.string().optional(),
      appWelcomeBadge: z.string().optional(),
      appFeaturedBanner: z.string().optional(),
    })
    .optional(),
});

export async function PATCH(req: NextRequest) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;
  const body = await req.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid settings update.' }, { status: 400 });
  }
  const repo = getRepository();
  let aiStatus = await repo.getAiProviderStatus();
  let monetization = await repo.getMonetizationConfig();
  let cmsContent = await repo.getCmsContent();

  if (parsed.data.aiProvider) {
    aiStatus = await repo.updateAiProviderConfig(parsed.data.aiProvider);
  }
  if (parsed.data.monetization) {
    monetization = await repo.updateMonetizationConfig(parsed.data.monetization);
  }
  if (parsed.data.cmsContent) {
    cmsContent = await repo.updateCmsContent(parsed.data.cmsContent);
  }

  return NextResponse.json({ aiStatus, monetization, cmsContent });
}
