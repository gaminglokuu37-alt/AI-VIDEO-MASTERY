import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { detectVerifiedPlatform } from '@/lib/auth/crypto';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { runRealAiTool } from '@/lib/ai/provider';
import { getRepository } from '@/lib/db/repository';
import { AI_TOOLS_CATALOG } from '@/lib/db/seed-data';
import { enforceFeatureAccess } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const repo = getRepository();
  const platform = detectVerifiedPlatform(req.headers);
  const [aiStatus, fullPerm, previewPerm] = await Promise.all([
    repo.getAiProviderStatus(),
    repo.getFeaturePermission('ai_tools_full_suite'),
    repo.getFeaturePermission('ai_tools_web_preview'),
  ]);

  const fullSuiteUnlocked =
    platform === 'android-app' ? (fullPerm?.appEnabled ?? true) : (fullPerm?.webEnabled ?? false);
  const webPreviewUnlocked =
    platform === 'android-app' ? true : (previewPerm?.webEnabled ?? true);

  return NextResponse.json({
    tools: AI_TOOLS_CATALOG,
    aiStatus,
    platform,
    fullSuiteUnlocked,
    webPreviewUnlocked,
  });
}

const generateSchema = z.object({
  toolKey: z.string().min(1),
  inputs: z.record(z.string(), z.string()),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = generateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid AI tool parameters.' }, { status: 400 });
  }

  const tool = AI_TOOLS_CATALOG.find((t) => t.key === parsed.data.toolKey);
  if (!tool) {
    return NextResponse.json({ error: 'Unknown AI Creator Tool.' }, { status: 404 });
  }

  const platform = detectVerifiedPlatform(req.headers);
  const user = await getAuthenticatedUser(req.headers);
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  // Server-side permission gate: web only gets preview tools unless admin enables full suite
  if (!isAdmin) {
    if (tool.webPreviewAllowed && platform === 'web') {
      const previewAccess = await enforceFeatureAccess(req, 'ai_tools_web_preview');
      if (!previewAccess.ok) return previewAccess.response;
    } else {
      const fullAccess = await enforceFeatureAccess(req, 'ai_tools_full_suite');
      if (!fullAccess.ok) return fullAccess.response;
    }
  }

  const result = await runRealAiTool({
    toolKey: parsed.data.toolKey,
    inputs: parsed.data.inputs,
  });

  if (!result.configured) {
    return NextResponse.json(
      {
        configured: false,
        setupRequired: true,
        code: 'AI_NOT_CONFIGURED',
        error: 'AI API credentials are not configured yet.',
        setupInstructions: result.setupInstructions,
      },
      { status: 503 }
    );
  }

  if (result.error || !result.output) {
    return NextResponse.json(
      {
        configured: true,
        error: result.error || 'AI generation failed.',
      },
      { status: 502 }
    );
  }

  const repo = getRepository();
  await repo.saveAiGeneration({
    userId: user?.id || null,
    toolKey: parsed.data.toolKey,
    provider: result.provider || 'configured',
    model: result.model || 'default',
    inputPayload: parsed.data.inputs,
    outputText: result.output,
    platform,
  });

  return NextResponse.json({
    configured: true,
    provider: result.provider,
    model: result.model,
    output: result.output,
  });
}
