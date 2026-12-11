import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  const hostHeader = (
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    ''
  )
    .split(':')[0]
    .trim()
    .toLowerCase();

  if (hostHeader === 'www.aprgroupbhadohi.com') {
    const destination = new URL(
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
      'https://aprgroupbhadohi.com'
    );
    return NextResponse.redirect(destination, 308);
  }

  const { pathname } = request.nextUrl;
  const needsAuthSession =
    pathname.startsWith('/property-bazaar') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/auth') ||
    pathname.startsWith('/property-submitted') ||
    (pathname.startsWith('/api/') && !pathname.startsWith('/api/static-page'));

  if (!needsAuthSession) {
    return;
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif)$).*)',
  ],
};
