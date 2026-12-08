import { NextRequest, NextResponse } from 'next/server';
import { detectVerifiedPlatform } from '@/lib/auth/crypto';
import { getAuthenticatedUser } from '@/lib/auth/session';
import { getRepository } from '@/lib/db/repository';
import type { PlatformType, UserProfile } from '@/types/domain';

export interface AccessContext {
  platform: PlatformType;
  user: UserProfile | null;
}

export async function getAccessContext(req: NextRequest): Promise<AccessContext> {
  const platform = detectVerifiedPlatform(req.headers);
  const user = await getAuthenticatedUser(req.headers);
  return { platform, user };
}

export function requireAuthError() {
  return NextResponse.json(
    {
      error: 'Authentication required. Please sign in to continue.',
      code: 'AUTH_REQUIRED',
    },
    { status: 401 }
  );
}

export function requireAdminError() {
  return NextResponse.json(
    {
      error: 'Administrator access required.',
      code: 'ADMIN_REQUIRED',
    },
    { status: 403 }
  );
}

export function appOnlyBlockedResponse(featureName: string, featureKey: string) {
  return NextResponse.json(
    {
      error: `${featureName} is exclusive to the AI Video Mastery Android App. Download the official Android APK to unlock all creator tools, full prompts, and studio services free.`,
      code: 'APP_ONLY_FEATURE',
      featureKey,
      downloadUrl: '/download-app',
    },
    { status: 403 }
  );
}

export async function enforceFeatureAccess(
  req: NextRequest,
  featureKey: string
): Promise<{ ok: true; ctx: AccessContext } | { ok: false; response: NextResponse }> {
  const ctx = await getAccessContext(req);
  const repo = getRepository();
  const permission = await repo.getFeaturePermission(featureKey);

  // Admins can test or inspect via admin dashboard, while standard enforcement applies to users
  if (permission) {
    if (permission.requiresAuth && !ctx.user) {
      return { ok: false, response: requireAuthError() };
    }

    const isAllowedOnPlatform =
      ctx.platform === 'android-app' ? permission.appEnabled : permission.webEnabled;

    if (!isAllowedOnPlatform) {
      return {
        ok: false,
        response: appOnlyBlockedResponse(permission.featureName, permission.featureKey),
      };
    }
  } else if (!ctx.user) {
    return { ok: false, response: requireAuthError() };
  }

  return { ok: true, ctx };
}

export async function enforceAdminAccess(
  req: NextRequest
): Promise<{ ok: true; user: UserProfile } | { ok: false; response: NextResponse }> {
  const user = await getAuthenticatedUser(req.headers);
  if (!user) {
    return { ok: false, response: requireAuthError() };
  }
  if (user.role !== 'admin' && user.role !== 'super_admin') {
    return { ok: false, response: requireAdminError() };
  }
  return { ok: true, user };
}
