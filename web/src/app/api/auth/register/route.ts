import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { detectVerifiedPlatform, signSessionToken } from '@/lib/auth/crypto';
import { SESSION_COOKIE_NAME } from '@/lib/auth/session';
import { getRepository } from '@/lib/db/repository';

const registerSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  fullName: z.string().min(2, 'Full name is required.'),
  phone: z.string().optional(),
  companyName: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid registration data.' },
        { status: 400 }
      );
    }

    const platform = detectVerifiedPlatform(req.headers);
    const repo = getRepository();
    const user = await repo.registerUser({
      ...parsed.data,
      preferredPlatform: platform,
    });

    const token = signSessionToken({ sub: user.id, email: user.email, role: user.role });
    const res = NextResponse.json({ user, token, platform }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to create account.';
    return NextResponse.json({ error: message }, { status: 409 });
  }
}
