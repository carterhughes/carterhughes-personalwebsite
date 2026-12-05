import type { APIRoute } from 'astro';
import { env } from 'cloudflare:workers';

export const prerender = false;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(body: Record<string, unknown>, status = 200): Response {
  return Response.json(body, { status });
}

export const POST: APIRoute = async ({ request }) => {
  let body: Record<string, unknown>;
  try {
    const value: unknown = await request.json();
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return json({ error: 'Please provide a valid email address.' }, 400);
    }
    body = value as Record<string, unknown>;
  } catch {
    return json({ error: 'Please provide a valid email address.' }, 400);
  }

  const company = typeof body.company === 'string' ? body.company.trim() : '';
  const website = typeof body.website === 'string' ? body.website.trim() : '';
  if (company || website) {
    return json({ ok: true });
  }

  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return json({ error: 'Please provide a valid email address.' }, 400);
  }

  const listId = Number(env.BREVO_LIST_ID);
  if (!env.BREVO_API_KEY || !Number.isInteger(listId) || listId <= 0) {
    console.error('Brevo subscription configuration is missing or invalid.');
    return json({ error: 'Subscriptions are temporarily unavailable.' }, 503);
  }

  try {
    const response = await fetch('https://api.brevo.com/v3/contacts', {
      method: 'POST',
      headers: {
        'api-key': env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        email,
        listIds: [listId],
        updateEnabled: true,
      }),
    });

    if ([200, 201, 204].includes(response.status)) {
      return json({ ok: true }, 200);
    }

    console.error(`Brevo subscription failed with status ${response.status}.`);
    if (response.status === 401 || response.status === 403) {
      return json({ error: 'Newsletter signups are temporarily unavailable.' }, 503);
    }
    return json({ error: 'Unable to subscribe right now. Please try again.' }, 502);
  } catch (error) {
    console.error('Brevo subscription request failed.', error);
    return json({ error: 'Unable to subscribe right now. Please try again.' }, 502);
  }
};
