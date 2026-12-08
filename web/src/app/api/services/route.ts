import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getRepository } from '@/lib/db/repository';
import { enforceAdminAccess } from '@/lib/permissions';

export async function GET() {
  const repo = getRepository();
  const services = await repo.listServices();
  return NextResponse.json({ services });
}

const serviceSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(2),
  slug: z.string().min(2),
  serviceGroup: z.enum(['video_ad', 'creative']).optional(),
  tagline: z.string().optional(),
  description: z.string().min(5),
  deliverables: z.array(z.string()).optional(),
  turnaroundDays: z.number().int().min(1).optional(),
  features: z.array(z.string()).optional(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  isAppOnly: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;
  const body = await req.json();
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid service payload.' }, { status: 400 });
  }
  const repo = getRepository();
  const service = await repo.upsertService(parsed.data);
  return NextResponse.json({ service });
}

export async function DELETE(req: NextRequest) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;
  const id = req.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Service id is required.' }, { status: 400 });
  }
  const repo = getRepository();
  const ok = await repo.deleteService(id);
  if (!ok) {
    return NextResponse.json({ error: 'Service not found.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
