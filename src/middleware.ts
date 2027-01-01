import { defineMiddleware } from 'astro:middleware';
import { env } from 'cloudflare:workers';

const securityHeaders = {
  'Content-Security-Policy': "base-uri 'self'; form-action 'self'; object-src 'none'",
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
} as const;

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url, cookies, locals } = context;
  const providedToken = url.searchParams.get('admin_token');
  const expectedToken = env.ADMIN_ANALYTICS_TOKEN;

  if (providedToken !== null) {
    if (!expectedToken || providedToken !== expectedToken) {
      return addSecurityHeaders(new Response('Forbidden.', {
        status: 403,
        headers: { 'Cache-Control': 'no-store' },
      }));
    }

    cookies.set('cf_admin_bypass', '1', {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    });

    url.searchParams.delete('admin_token');
    return addSecurityHeaders(new Response(null, {
      status: 302,
      headers: {
        Location: `${url.pathname}${url.search}`,
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    }));
  }

  const cookieBypass = cookies.get('cf_admin_bypass')?.value === '1';
  const headerBypass = Boolean(expectedToken)
    && request.headers.get('x-admin-bypass') === expectedToken;
  const host = url.hostname;
  const isLocalHost = host === 'localhost' || host === '127.0.0.1' || host === '::1';
  const userAgent = request.headers.get('user-agent')?.toLowerCase() ?? '';
  const isAutomated = /bot|crawler|spider|headless|playwright|lighthouse|axe|selenium/.test(userAgent);
  const adminBypass = cookieBypass
    || headerBypass
    || isLocalHost
    || import.meta.env.DEV
    || isAutomated;

  locals.adminBypass = adminBypass;

  if (!adminBypass
    && request.method === 'GET'
    && request.headers.get('accept')?.includes('text/html')
    && !url.pathname.startsWith('/api/')
    && !url.pathname.startsWith('/go/')
    && !url.pathname.startsWith('/admin/')
    && !url.pathname.startsWith('/analytics/')
    && !url.pathname.startsWith('/_astro/')
    && env.ANALYTICS_DB) {
    const day = new Date().toISOString().slice(0, 10);
    const referrer = normalizeReferrer(request.headers.get('referer'), url.origin);
    const hasSessionCookie = cookies.get('cf_analytics_session')?.value === '1';
    if (!hasSessionCookie) {
      cookies.set('cf_analytics_session', '1', {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 30,
      });
    }
    try {
      const statements = [
        env.ANALYTICS_DB.prepare(
          `INSERT INTO pageview_daily (day, path, views)
           VALUES (?, ?, 1)
           ON CONFLICT(day, path) DO UPDATE SET views = views + 1`,
        ).bind(day, url.pathname),
        env.ANALYTICS_DB.prepare(
          `INSERT INTO pageview_referrer_daily (day, referrer, views)
           VALUES (?, ?, 1)
           ON CONFLICT(day, referrer) DO UPDATE SET views = views + 1`,
        ).bind(day, referrer),
      ];
      if (!hasSessionCookie) {
        statements.push(
          env.ANALYTICS_DB.prepare(
            `INSERT INTO visit_daily (day, visits)
             VALUES (?, 1)
             ON CONFLICT(day) DO UPDATE SET visits = visits + 1`,
          ).bind(day),
          env.ANALYTICS_DB.prepare(
            `INSERT INTO visit_path_daily (day, path, visits)
             VALUES (?, ?, 1)
             ON CONFLICT(day, path) DO UPDATE SET visits = visits + 1`,
          ).bind(day, url.pathname),
        );
      }
      await env.ANALYTICS_DB.batch(statements);
    } catch (error) {
      console.error('Failed to record pageview in D1:', error);
    }
  }

  const response = await next();
  return addSecurityHeaders(response);
});

function normalizeReferrer(referrer: string | null, origin: string): string {
  if (!referrer) return 'Direct';
  try {
    const referrerUrl = new URL(referrer);
    if (referrerUrl.origin === origin) return 'Internal';
    return referrerUrl.hostname.replace(/^www\./, '') || 'Unknown';
  } catch {
    return 'Unknown';
  }
}

function addSecurityHeaders(response: Response): Response {
  const headers = new Headers(response.headers);

  for (const [name, value] of Object.entries(securityHeaders)) {
    headers.set(name, value);
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
