import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getRepository } from '@/lib/db/repository';
import { requireAuthError } from '@/lib/permissions';

const checkoutSchema = z.object({
  paymentType: z.enum(['subscription', 'one_time_product', 'service_order']),
  planId: z.string().optional(),
  productId: z.string().optional(),
  orderId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return requireAuthError();

  const body = await req.json().catch(() => null);
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid checkout request.' },
      { status: 400 }
    );
  }

  const repo = getRepository();
  const { config } = await repo.getMonetizationConfig();

  if (parsed.data.paymentType === 'subscription' && !config.subscriptionsEnabled) {
    return NextResponse.json(
      {
        error: 'Subscriptions are disabled at launch. Core creator features are free.',
        code: 'MONETIZATION_DISABLED',
      },
      { status: 503 }
    );
  }

  if (parsed.data.paymentType !== 'subscription' && !config.oneTimePaymentsEnabled) {
    return NextResponse.json(
      {
        error: 'One-time payments are currently disabled.',
        code: 'MONETIZATION_DISABLED',
      },
      { status: 503 }
    );
  }

  // Payment provider integration is intentionally not enabled without server-side provider keys/webhooks
  return NextResponse.json(
    {
      error:
        'Payment provider credentials and webhook verification are not configured on the server. Payments cannot be confirmed without server-side provider verification.',
      code: 'PAYMENT_PROVIDER_NOT_CONFIGURED',
    },
    { status: 503 }
  );
}
