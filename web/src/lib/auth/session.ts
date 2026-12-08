import { cookies, headers } from 'next/headers';
import { verifySessionToken } from '@/lib/auth/crypto';
import { getSupabaseAdminClient, isSupabaseConfigured } from '@/lib/supabase/config';
import type { UserProfile } from '@/types/domain';
import { getRepository } from '@/lib/db/repository';

export const SESSION_COOKIE_NAME = 'avm_session';

export async function getAuthenticatedUser(requestHeaders?: Headers): Promise<UserProfile | null> {
  const hdrs = requestHeaders ?? (await headers());
  const authHeader = hdrs.get('authorization');
  let token: string | undefined;

  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  }

  if (!token) {
    const cookieStore = await cookies();
    token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  }

  if (!token) return null;

  // 1. Check signed platform JWT (used by Local Mode and unified API tokens)
  const payload = verifySessionToken(token);
  if (payload) {
    const repo = getRepository();
    const user = await repo.getUserById(payload.sub);
    if (user && user.isActive) return user;
  }

  // 2. If Supabase is configured, also accept native Supabase Access Tokens (e.g. from Flutter supabase_flutter)
  if (isSupabaseConfigured()) {
    const admin = getSupabaseAdminClient();
    if (admin) {
      const { data, error } = await admin.auth.getUser(token);
      if (!error && data?.user) {
        const repo = getRepository();
        const profile = await repo.getUserById(data.user.id);
        if (profile && profile.isActive) return profile;
      }
    }
  }

  return null;
}
