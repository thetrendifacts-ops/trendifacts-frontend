import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

function safeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  let diff = aBytes.length ^ bBytes.length;
  const maxLen = Math.max(aBytes.length, bBytes.length);

  for (let i = 0; i < maxLen; i++) {
    diff |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  }

  return diff === 0;
}

function parseBasicAuth(authHeader: string | null): { user: string; pwd: string } | null {
  if (!authHeader) return null;
  const spaceIdx = authHeader.indexOf(' ');
  if (spaceIdx === -1) return null;

  const scheme = authHeader.slice(0, spaceIdx);
  if (scheme.toLowerCase() !== 'basic') return null;

  const encoded = authHeader.slice(spaceIdx + 1).trim();
  if (!encoded) return null;

  try {
    const binary = atob(encoded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const decoded = new TextDecoder().decode(bytes);
    const sepIdx = decoded.indexOf(':');
    if (sepIdx === -1) return null;

    return {
      user: decoded.slice(0, sepIdx),
      pwd: decoded.slice(sepIdx + 1),
    };
  } catch {
    return null;
  }
}

export function middleware(req: NextRequest) {
  // Automatically allow localhost without password prompt
  if (process.env.NODE_ENV === 'development') {
    return NextResponse.next();
  }

  const { pathname } = req.nextUrl;

  const isAdminPage = pathname.startsWith('/admin');
  const isProtectedApi =
    (pathname.startsWith('/api/posts') && req.method !== 'GET') ||
    pathname.startsWith('/api/upload') ||
    pathname.startsWith('/api/tool-affiliates');

  if (!isAdminPage && !isProtectedApi) {
    return NextResponse.next();
  }

  const adminUser = process.env.ADMIN_USERNAME || 'admin';
  const adminPass = process.env.ADMIN_PASSWORD;

  if (!adminPass) {
    return new NextResponse('Admin credentials not configured in environment variables.', {
      status: 500,
    });
  }

  const credentials = parseBasicAuth(req.headers.get('authorization'));
  if (
    credentials &&
    safeEqual(credentials.user, adminUser) &&
    safeEqual(credentials.pwd, adminPass)
  ) {
    return NextResponse.next();
  }

  return new NextResponse('Authentication required', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Trendifacts Admin Dashboard"',
    },
  });
}

export const proxy = middleware;
export default middleware;

export const config = {
  matcher: [
    '/admin/:path*',
    '/api/posts/:path*',
    '/api/upload/:path*',
    '/api/tool-affiliates/:path*',
  ],
};