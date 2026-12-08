import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { detectVerifiedPlatform } from '@/lib/auth/crypto';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getRepository } from '@/lib/db/repository';
import { enforceAdminAccess } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const repo = getRepository();
  const platform = detectVerifiedPlatform(req.headers);
  const user = await getAuthenticatedUser(req.headers);
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  const searchParams = req.nextUrl.searchParams;
  const category = searchParams.get('category') || undefined;
  const search = searchParams.get('search') || undefined;

  const [prompts, categories, perm] = await Promise.all([
    repo.listPrompts({ category, search, includeUnpublished: isAdmin }),
    repo.listCategories('prompt'),
    repo.getFeaturePermission('prompt_marketplace_full'),
  ]);

  const allowFullOnClient =
    isAdmin || (platform === 'android-app' ? (perm?.appEnabled ?? true) : (perm?.webEnabled ?? false));

  const safePrompts = prompts.map((p) => {
    if (allowFullOnClient || !p.isAppOnly) {
      return p;
    }
    return {
      ...p,
      fullPrompt: '',
      instructions: 'Download the AI Video Mastery Android App to unlock step-by-step instructions and the complete copyable prompt.',
      exampleOutput: '',
      lockedOnWeb: true,
    };
  });

  return NextResponse.json({
    prompts: safePrompts,
    categories,
    fullAccessUnlocked: allowFullOnClient,
    platform,
  });
}

const promptUpsertSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(3),
  categoryId: z.string().min(1),
  description: z.string().min(5),
  promptPreview: z.string().min(5),
  fullPrompt: z.string().min(5),
  instructions: z.string().optional(),
  exampleOutput: z.string().optional(),
  coverImage: z.string().optional(),
  tags: z.array(z.string()).optional(),
  aiModel: z.string().optional(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  isAppOnly: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;

  const body = await req.json();
  const parsed = promptUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid prompt data.' },
      { status: 400 }
    );
  }

  const repo = getRepository();
  const prompt = await repo.upsertPrompt(parsed.data);
  return NextResponse.json({ prompt }, { status: parsed.data.id ? 200 : 201 });
}
