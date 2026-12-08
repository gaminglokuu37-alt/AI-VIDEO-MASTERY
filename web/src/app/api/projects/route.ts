import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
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

const createProjectSchema = z.object({
  title: z.string().min(2, 'Project title is required.'),
  projectType: z.string().optional(),
  summary: z.string().optional(),
  aiOutput: z.string().nullable().optional(),
  deliverableUrls: z
    .array(
      z.object({
        name: z.string(),
        url: z.string(),
        size: z.string(),
      })
    )
    .optional(),
});

export async function POST(req: NextRequest) {
  const access = await enforceFeatureAccess(req, 'customer_project_workspace');
  if (!access.ok) return access.response;

  const body = await req.json().catch(() => null);
  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid project data.' },
      { status: 400 }
    );
  }

  const repo = getRepository();
  const project = await repo.createProject({
    userId: access.ctx.user!.id,
    ...parsed.data,
  });

  return NextResponse.json({ project }, { status: 201 });
}
