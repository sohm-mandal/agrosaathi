import { NextResponse, type NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('agro_admin_token');
  const loggingIn = request.nextUrl.pathname.startsWith('/login');
  if (!token && !loggingIn) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  if (token && loggingIn) {
    return NextResponse.redirect(new URL('/', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
