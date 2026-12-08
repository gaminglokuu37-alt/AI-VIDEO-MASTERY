import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { detectVerifiedPlatform } from '@/lib/auth/crypto';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getRepository } from '@/lib/db/repository';

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  const platform = detectVerifiedPlatform(req.headers);
  const repo = getRepository();
  const permissions = await repo.listFeaturePermissions();

  return NextResponse.json({
    user,
    platform,
    permissions,
  });
}

const updateProfileSchema = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().nullable().optional(),
  companyName: z.string().nullable().optional(),
  themePreference: z.enum(['dark', 'light']).optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  const body = await req.json();
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid profile update.' }, { status: 400 });
  }

  const repo = getRepository();
  const updated = await repo.updateUserProfile(user.id, {
    ...(parsed.data.fullName ? { fullName: parsed.data.fullName } : {}),
    ...(parsed.data.phone !== undefined ? { phone: parsed.data.phone } : {}),
    ...(parsed.data.companyName !== undefined ? { companyName: parsed.data.companyName } : {}),
    ...(parsed.data.themePreference ? { themePreference: parsed.data.themePreference } : {}),
  });
  return NextResponse.json({ user: updated });
}
