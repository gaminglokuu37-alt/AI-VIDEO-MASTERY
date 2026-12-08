import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getRepository } from '@/lib/db/repository';
import { enforceFeatureAccess, requireAuthError } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return requireAuthError();
  const repo = getRepository();
  const favorites = await repo.listFavorites(user.id);
  return NextResponse.json({ favorites });
}

const favSchema = z.object({
  itemType: z.enum(['prompt', 'product', 'service']),
  itemId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  const access = await enforceFeatureAccess(req, 'prompt_marketplace_full');
  if (!access.ok) return access.response;

  const body = await req.json();
  const parsed = favSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid favorite item.' }, { status: 400 });
  }

  const repo = getRepository();
  const result = await repo.toggleFavorite(
    access.ctx.user!.id,
    parsed.data.itemType,
    parsed.data.itemId
  );
  return NextResponse.json(result);
}
