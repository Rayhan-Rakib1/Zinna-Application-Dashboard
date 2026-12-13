import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_AUTH_COOKIE_NAME } from '@/lib/auth/admin-cookie';

const LOGIN_PATH = '/login';
const DASHBOARD_PATH = '/dashboard';

// Routes that don't require authentication.
const publicRoutes = ['/login', '/auth/sign-in', '/auth/sign-up'];
const publicAssetPrefixes = ['/images/'];
const publicAssetPattern = /\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$/i;

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const accessToken = request.cookies.get(ADMIN_AUTH_COOKIE_NAME)?.value;

    // Never gate API routes or static public assets through the page auth redirect logic.
    if (
        pathname.startsWith('/api/') ||
        publicAssetPrefixes.some((prefix) => pathname.startsWith(prefix)) ||
        publicAssetPattern.test(pathname)
    ) {
        return NextResponse.next();
    }

    if (pathname === '/') {
        const redirectUrl = new URL(accessToken ? DASHBOARD_PATH : LOGIN_PATH, request.url);
        return NextResponse.redirect(redirectUrl);
    }

    if (publicRoutes.includes(pathname)) {
        if (accessToken) {
            const dashboardUrl = new URL(DASHBOARD_PATH, request.url);
            return NextResponse.redirect(dashboardUrl);
        }

        return NextResponse.next();
    }

    if (!accessToken) {
        const loginUrl = new URL(LOGIN_PATH, request.url);
        return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
}

// Configure which routes to apply proxy to
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public image/static asset files
         */
        '/((?!_next/static|_next/image|favicon.ico|images|api).*)',
    ],
};
