import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { detectVerifiedPlatform } from '@/lib/auth/crypto';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getRepository } from '@/lib/db/repository';
import { enforceAdminAccess, requireAuthError } from '@/lib/permissions';

export async function GET(req: NextRequest) {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) return requireAuthError();
  const repo = getRepository();
  const isAdmin = user.role === 'admin' || user.role === 'super_admin';
  const tickets = await repo.listSupportTickets(isAdmin ? undefined : user.id);
  return NextResponse.json({ tickets });
}

const ticketSchema = z.object({
  name: z.string().min(2, 'Name is required.'),
  email: z.string().email('Valid email is required.'),
  subject: z.string().min(3, 'Subject is required.'),
  category: z.string().optional().default('general'),
  message: z.string().min(10, 'Please enter at least 10 characters.'),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = ticketSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || 'Invalid support request.' },
      { status: 400 }
    );
  }

  const user = await getAuthenticatedUser(req.headers);
  const platform = detectVerifiedPlatform(req.headers);
  const repo = getRepository();
  const ticket = await repo.createSupportTicket({
    ...parsed.data,
    userId: user?.id || null,
    sourcePlatform: platform,
  });

  return NextResponse.json({ ticket }, { status: 201 });
}

const adminReplySchema = z.object({
  id: z.string().min(1),
  status: z.enum(['Open', 'In Progress', 'Resolved', 'Closed']).optional(),
  adminReply: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  const adminCheck = await enforceAdminAccess(req);
  if (!adminCheck.ok) return adminCheck.response;
  const body = await req.json();
  const parsed = adminReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid ticket update.' }, { status: 400 });
  }
  const repo = getRepository();
  const ticket = await repo.updateSupportTicket(parsed.data.id, {
    status: parsed.data.status,
    adminReply: parsed.data.adminReply,
  });
  if (!ticket) {
    return NextResponse.json({ error: 'Ticket not found.' }, { status: 404 });
  }
  return NextResponse.json({ ticket });
}
