import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_AUTH_COOKIE_MAX_AGE,
  ADMIN_AUTH_COOKIE_NAME,
  LEGACY_AUTH_COOKIE_NAMES,
} from '@/lib/auth/admin-cookie';

const UPSTREAM_API_BASE_URL =
  process.env.API_PROXY_TARGET_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'http://localhost:5000/api/v1';

const HOP_BY_HOP_HEADERS = new Set([
  'connection',
  'content-length',
  'content-encoding',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

function buildUpstreamUrl(pathSegments: string[], search: string) {
  const upstreamBase = UPSTREAM_API_BASE_URL.replace(/\/$/, '');
  const upstreamPath = pathSegments.join('/');
  return `${upstreamBase}/${upstreamPath}${search}`;
}

function buildUpstreamHeaders(request: NextRequest) {
  const headers = new Headers(request.headers);

  headers.delete('origin');
  headers.delete('referer');
  headers.delete('host');
  headers.delete('content-length');
  headers.delete('accept-encoding');
  headers.delete('connection');
  headers.delete('x-forwarded-for');
  headers.delete('x-forwarded-host');
  headers.delete('x-forwarded-proto');
  headers.delete('sec-fetch-site');
  headers.delete('sec-fetch-mode');
  headers.delete('sec-fetch-dest');
  headers.delete('sec-fetch-user');
  headers.delete('authorization');

  const adminToken = request.cookies.get(ADMIN_AUTH_COOKIE_NAME)?.value;
  const cookiePairs = request.cookies
    .getAll()
    .filter((cookie) => !LEGACY_AUTH_COOKIE_NAMES.some((name) => name === cookie.name))
    .map((cookie) => `${cookie.name}=${cookie.value}`);

  if (adminToken) {
    cookiePairs.push(`access_token=${adminToken}`);
  }

  if (cookiePairs.length > 0) {
    headers.set('cookie', cookiePairs.join('; '));
  } else {
    headers.delete('cookie');
  }

  return headers;
}

function getTokenFromApiResponse(data: unknown) {
  if (!data || typeof data !== 'object') return undefined;

  const payload = data as { data?: unknown; token?: unknown };
  if (typeof payload.data === 'string') return payload.data;
  if (payload.data && typeof payload.data === 'object') {
    const nested = payload.data as { token?: unknown; accessToken?: unknown };
    if (typeof nested.token === 'string') return nested.token;
    if (typeof nested.accessToken === 'string') return nested.accessToken;
  }
  if (typeof payload.token === 'string') return payload.token;

  return undefined;
}

async function getLoginToken(path: string[], upstreamResponse: Response) {
  if (path.join('/') !== 'admin/login' || !upstreamResponse.ok) return undefined;

  try {
    return getTokenFromApiResponse(await upstreamResponse.clone().json());
  } catch {
    return undefined;
  }
}

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  const upstreamUrl = buildUpstreamUrl(path, request.nextUrl.search);
  const method = request.method.toUpperCase();
  const hasBody = !['GET', 'HEAD'].includes(method);
  const upstreamResponse = await fetch(upstreamUrl, {
    method,
    headers: buildUpstreamHeaders(request),
    body: hasBody ? request.body : undefined,
    // Required by undici when streaming a request body.
    duplex: hasBody ? 'half' : undefined,
    cache: 'no-store',
  } as RequestInit & { duplex?: 'half' });

  const responseHeaders = new Headers();
  upstreamResponse.headers.forEach((value, key) => {
    const normalizedKey = key.toLowerCase();
    if (
      HOP_BY_HOP_HEADERS.has(normalizedKey) ||
      normalizedKey === 'set-cookie' ||
      normalizedKey.startsWith('access-control-')
    ) {
      return;
    }

    responseHeaders.set(key, value);
  });

  const loginToken = await getLoginToken(path, upstreamResponse);
  const response = new NextResponse(upstreamResponse.body, {
    status: upstreamResponse.status,
    headers: responseHeaders,
  });

  if (loginToken) {
    response.cookies.set(ADMIN_AUTH_COOKIE_NAME, loginToken, {
      httpOnly: true,
      secure: request.nextUrl.protocol === 'https:',
      sameSite: 'lax',
      maxAge: ADMIN_AUTH_COOKIE_MAX_AGE,
      path: '/',
    });
  }

  if (path.join('/') === 'admin/logout' || upstreamResponse.status === 401) {
    response.cookies.delete(ADMIN_AUTH_COOKIE_NAME);
    LEGACY_AUTH_COOKIE_NAMES.forEach((cookieName) => {
      response.cookies.delete(cookieName);
    });
  }

  return response;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, context);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, context);
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, context);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, context);
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, context);
}

export async function OPTIONS(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, context);
}
