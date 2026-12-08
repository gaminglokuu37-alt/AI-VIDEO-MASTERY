import crypto from 'node:crypto';
import type { PlatformType, UserRole } from '@/types/domain';

const DEFAULT_DEV_AUTH_SECRET = 'avm-local-dev-auth-secret-do-not-use-in-prod-2026';
const DEFAULT_DEV_APP_SECRET = 'avm-android-v1-client-secret';

function isProdRuntime(): boolean {
  return (
    process.env.NODE_ENV === 'production' &&
    process.env.NEXT_PHASE !== 'phase-production-build'
  );
}

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (isProdRuntime()) {
    throw new Error('AUTH_SECRET environment variable must be configured in production (min 16 characters).');
  }
  return DEFAULT_DEV_AUTH_SECRET;
}

export function getAndroidAppClientSecret(): string | null {
  const secret = process.env.ANDROID_APP_CLIENT_SECRET?.trim();
  if (secret && secret.length >= 12) {
    return secret;
  }
  if (isProdRuntime()) {
    return null;
  }
  return DEFAULT_DEV_APP_SECRET;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export interface SessionTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  exp: number;
}

export function signSessionToken(payload: Omit<SessionTokenPayload, 'exp'>, ttlSeconds = 60 * 60 * 24 * 7): string {
  const fullPayload: SessionTokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const body = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getAuthSecret()).update(body).digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string): SessionTokenPayload | null {
  if (!token || !token.includes('.')) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  let expectedSig: string;
  try {
    expectedSig = crypto.createHmac('sha256', getAuthSecret()).update(body).digest('base64url');
  } catch {
    return null;
  }
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionTokenPayload;
    if (!parsed.sub || !parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Server-side platform verification.
 * Web browser requests never carry a valid Android app client secret.
 */
export function detectVerifiedPlatform(headers: Headers): PlatformType {
  const requested = headers.get('x-avm-platform');
  const appSecret = headers.get('x-avm-app-key');
  const expectedSecret = getAndroidAppClientSecret();
  if (requested === 'android-app' && appSecret && expectedSecret) {
    const expected = Buffer.from(expectedSecret);
    const provided = Buffer.from(appSecret);
    if (expected.length === provided.length && crypto.timingSafeEqual(expected, provided)) {
      return 'android-app';
    }
  }
  return 'web';
}
