import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getRepository } from '@/lib/db/repository';
import { enforceFeatureAccess, requireAuthError } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return requireAuthError();

  const access = await enforceFeatureAccess(req, 'customer_project_workspace');
  const repo = getRepository();
  const isAdmin = user.role === 'admin' || user.role === 'super_admin';
  const projects = await repo.listProjects(isAdmin ? undefined : user.id);

  if (!access.ok && !isAdmin) {
    // Allow order status overview on web while locking deliverable downloads to Android App
    const sanitized = projects.map((p) => ({
      ...p,
      deliverableUrls: [],
      aiOutput: p.aiOutput ? 'Open the Android App to view & export full generated project outputs.' : null,
      lockedOnWeb: true,
    }));
    return NextResponse.json({ projects: sanitized, workspaceUnlocked: false });
  }

  return NextResponse.json({ projects, workspaceUnlocked: true });
}
