import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getRepository } from '@/lib/db/repository';
import { enforceAdminAccess } from '@/lib/permissions';
import { ORDER_STATUSES } from '@/types/domain';

const updateOrderSchema = z.object({
  status: z.enum(ORDER_STATUSES as [typeof ORDER_STATUSES[number], ...typeof ORDER_STATUSES[number][]]).optional(),
  adminNotes: z.string().optional(),
  quotedAmountCents: z.number().int().nullable().optional(),
  deliverableUrl: z.string().optional(),
  deliverableName: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;

  const { id } = await context.params;
  const body = await req.json();
  const parsed = updateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid order update.' }, { status: 400 });
  }

  const repo = getRepository();
  const order = await repo.updateOrderStatus(id, parsed.data);
  if (!order) {
    return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
  }

  return NextResponse.json({ order });
}
