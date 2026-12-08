import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getRepository } from '@/lib/db/repository';
import { enforceAdminAccess } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;
  const repo = getRepository();
  const users = await repo.listUsers();
  return NextResponse.json({ users });
}

const patchUserSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(['customer', 'admin', 'super_admin']).optional(),
  isActive: z.boolean().optional(),
  fullName: z.string().min(2).optional(),
});

export async function PATCH(req: NextRequest) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;
  const body = await req.json();
  const parsed = patchUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid user update.' }, { status: 400 });
  }
  const repo = getRepository();
  const updated = await repo.adminUpdateUser(parsed.data.userId, {
    ...(parsed.data.role ? { role: parsed.data.role } : {}),
    ...(parsed.data.isActive !== undefined ? { isActive: parsed.data.isActive } : {}),
    ...(parsed.data.fullName ? { fullName: parsed.data.fullName } : {}),
  });
  if (!updated) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  }
  return NextResponse.json({ user: updated });
}
