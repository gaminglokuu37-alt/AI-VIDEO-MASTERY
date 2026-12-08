import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getRepository } from '@/lib/db/repository';
import { enforceFeatureAccess, requireAuthError } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return requireAuthError();

  const repo = getRepository();
  const isAdmin = user.role === 'admin' || user.role === 'super_admin';
  const orders = await repo.listOrders(isAdmin ? undefined : user.id);
  return NextResponse.json({ orders });
}

const createOrderSchema = z.object({
  serviceId: z.string().optional(),
  serviceTitle: z.string().optional(),
  customerName: z.string().min(2, 'Customer name is required.'),
  businessName: z.string().optional().default(''),
  contactEmail: z.string().email('Valid contact email is required.'),
  contactPhone: z.string().min(5, 'Contact phone/WhatsApp is required.'),
  productDescription: z.string().min(10, 'Please describe your product or service.'),
  videoType: z.string().optional().default('Product Advertisement Videos'),
  preferredDuration: z.string().optional().default('30 seconds'),
  preferredLanguage: z.string().optional().default('English'),
  videoStyle: z.string().optional().default('Modern Cinematic'),
  additionalInstructions: z.string().optional().default(''),
  referenceFiles: z.array(z.string()).optional().default([]),
  logoUrl: z.string().nullable().optional(),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Please complete all required order fields.' },
      { status: 400 }
    );
  }

  const featureKey =
    parsed.data.serviceId === 'srv-video-ads' || !parsed.data.serviceId
      ? 'video_ad_order_studio'
      : 'creative_service_orders';

  const access = await enforceFeatureAccess(req, featureKey);
  if (!access.ok) {
    return access.response;
  }

  const repo = getRepository();
  const order = await repo.createOrder({
    ...parsed.data,
    userId: access.ctx.user!.id,
    sourcePlatform: access.ctx.platform,
  });

  return NextResponse.json({ order }, { status: 201 });
}
