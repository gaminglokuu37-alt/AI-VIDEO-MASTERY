import { NextRequest, NextResponse } from 'next/server';

function getAllowedOrigins(): Set<string> {
  const origins = new Set<string>(['https://gaminglokuu37-alt.github.io']);
  const envOrigins = (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  for (const o of envOrigins) {
    origins.add(o);
  }
  if (process.env.NODE_ENV !== 'production') {
    origins.add('http://localhost:3000');
    origins.add('http://127.0.0.1:3000');
    origins.add('http://localhost:3030');
    origins.add('http://127.0.0.1:3030');
  }
  return origins;
}

function applySecurityHeaders(res: NextResponse) {
  res.headers.set('X-Content-Type-Options', 'nosniff');
  res.headers.set('X-Frame-Options', 'DENY');
  res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
}

export function middleware(req: NextRequest) {
  const origin = req.headers.get('origin');
  const allowed = getAllowedOrigins();
  const originAllowed = Boolean(origin && allowed.has(origin));

  if (req.method === 'OPTIONS') {
    if (origin && !originAllowed) {
      return new NextResponse(null, { status: 403 });
    }
    const preflight = new NextResponse(null, { status: 204 });
    if (origin && originAllowed) {
      preflight.headers.set('Access-Control-Allow-Origin', origin);
      preflight.headers.set('Access-Control-Allow-Credentials', 'true');
      preflight.headers.set('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
      preflight.headers.set(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization, x-avm-platform, x-avm-app-key'
      );
      preflight.headers.set('Vary', 'Origin');
    }
    applySecurityHeaders(preflight);
    return preflight;
  }

  const res = NextResponse.next();
  if (origin && originAllowed) {
    res.headers.set('Access-Control-Allow-Origin', origin);
    res.headers.set('Access-Control-Allow-Credentials', 'true');
    res.headers.set('Vary', 'Origin');
  }
  applySecurityHeaders(res);
  return res;
}

export const config = {
  matcher: ['/api/:path*'],
};
