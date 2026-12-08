import { NextRequest, NextResponse } from 'next/server';
import { getRepository } from '@/lib/db/repository';
import { enforceAdminAccess, enforceFeatureAccess } from '@/lib/permissions';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const repo = getRepository();
  const prompt = await repo.getPromptById(id);
  if (!prompt) {
    return NextResponse.json({ error: 'Prompt not found.' }, { status: 404 });
  }

  const access = await enforceFeatureAccess(req, 'prompt_marketplace_full');
  if (!access.ok) {
    return access.response;
  }

  return NextResponse.json({ prompt });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const access = await enforceFeatureAccess(req, 'prompt_marketplace_full');
  if (!access.ok) {
    return access.response;
  }

  const repo = getRepository();
  const prompt = await repo.getPromptById(id);
  if (!prompt) {
    return NextResponse.json({ error: 'Prompt not found.' }, { status: 404 });
  }
  await repo.incrementPromptCopy(prompt.id);
  return NextResponse.json({ ok: true, fullPrompt: prompt.fullPrompt, copyCount: prompt.copyCount + 1 });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;
  const { id } = await context.params;
  const repo = getRepository();
  const deleted = await repo.deletePrompt(id);
  if (!deleted) {
    return NextResponse.json({ error: 'Prompt not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
