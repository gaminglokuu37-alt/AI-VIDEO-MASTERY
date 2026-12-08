import { NextRequest, NextResponse } from 'next/server';
import { getRepository } from '@/lib/db/repository';
import { enforceAdminAccess } from '@/lib/permissions';

export async function POST(req: NextRequest) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;

  const body = (await req.json()) as { type: string; payload: Record<string, unknown> };
  const repo = getRepository();

  switch (body.type) {
    case 'category': {
      const item = await repo.upsertCategory(body.payload as never);
      return NextResponse.json({ item });
    }
    case 'product': {
      const item = await repo.upsertProduct(body.payload as never);
      return NextResponse.json({ item });
    }
    case 'portfolio': {
      const item = await repo.upsertPortfolioItem(body.payload as never);
      return NextResponse.json({ item });
    }
    case 'tutorial': {
      const item = await repo.upsertTutorial(body.payload as never);
      return NextResponse.json({ item });
    }
    case 'blog': {
      const item = await repo.upsertBlogPost(body.payload as never);
      return NextResponse.json({ item });
    }
    case 'app_version': {
      const item = await repo.createAppVersion(body.payload as never);
      return NextResponse.json({ item }, { status: 201 });
    }
    default:
      return NextResponse.json({ error: 'Unsupported content type.' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;

  const type = req.nextUrl.searchParams.get('type');
  const id = req.nextUrl.searchParams.get('id');
  if (!type || !id) {
    return NextResponse.json({ error: 'Missing type or id.' }, { status: 400 });
  }

  const repo = getRepository();
  let ok = false;
  if (type === 'category') ok = await repo.deleteCategory(id);
  if (type === 'product') ok = await repo.deleteProduct(id);
  if (type === 'portfolio') ok = await repo.deletePortfolioItem(id);
  if (type === 'prompt') ok = await repo.deletePrompt(id);

  return NextResponse.json({ ok });
}
