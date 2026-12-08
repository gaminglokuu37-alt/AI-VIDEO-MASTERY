import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getRepository } from '@/lib/db/repository';
import { requireAuthError } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return requireAuthError();
  const repo = getRepository();
  const notifications = await repo.listNotifications(user.id);
  return NextResponse.json({ notifications });
}

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return requireAuthError();
  const repo = getRepository();
  await repo.markNotificationsRead(user.id);
  return NextResponse.json({ ok: true });
}
