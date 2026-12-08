import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getRepository } from '@/lib/db/repository';
import { enforceAdminAccess } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;
  const repo = getRepository();
  const permissions = await repo.listFeaturePermissions();
  return NextResponse.json({ permissions });
}

const updatePermSchema = z.object({
  featureKey: z.string().min(1),
  webEnabled: z.boolean().optional(),
  appEnabled: z.boolean().optional(),
  requiresAuth: z.boolean().optional(),
});

export async function PATCH(req: NextRequest) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;
  const body = await req.json();
  const parsed = updatePermSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid permission update.' }, { status: 400 });
  }
  const repo = getRepository();
  const permission = await repo.updateFeaturePermission(parsed.data.featureKey, {
    ...(parsed.data.webEnabled !== undefined ? { webEnabled: parsed.data.webEnabled } : {}),
    ...(parsed.data.appEnabled !== undefined ? { appEnabled: parsed.data.appEnabled } : {}),
    ...(parsed.data.requiresAuth !== undefined ? { requiresAuth: parsed.data.requiresAuth } : {}),
  });
  if (!permission) {
    return NextResponse.json({ error: 'Permission key not found.' }, { status: 404 });
  }
  return NextResponse.json({ permission });
}
