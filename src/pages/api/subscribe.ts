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

  if (!env.KIT_API_KEY) {
    console.error('Kit subscription configuration is missing.');
    return json({ error: 'Subscriptions are temporarily unavailable.' }, 503);
  }

  try {
    const subscribersUrl =
      env.KIT_SUBSCRIBERS_URL || 'https://api.kit.com/v4/subscribers';
    const subscriber: Record<string, unknown> = { email_address: email };

    const subscriberResponse = await fetch(subscribersUrl, {
      method: 'POST',
      headers: {
        'X-Kit-Api-Key': env.KIT_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify(subscriber),
    });

    if (![200, 201, 202, 204].includes(subscriberResponse.status)) {
      console.error(
        `Kit subscriber creation failed with status ${subscriberResponse.status}.`
      );
      if (
        subscriberResponse.status === 401 ||
        subscriberResponse.status === 403
      ) {
        return json(
          { error: 'Newsletter signups are temporarily unavailable.' },
          503
        );
      }
      return json(
        { error: 'Unable to subscribe right now. Please try again.' },
        502
      );
    }

    const tagId = Number(env.KIT_TAG_ID);
    if (env.KIT_TAG_ID && Number.isInteger(tagId) && tagId > 0) {
      const tagResponse = await fetch(
        `https://api.kit.com/v4/tags/${tagId}/subscribers`,
        {
          method: 'POST',
          headers: {
            'X-Kit-Api-Key': env.KIT_API_KEY,
            'content-type': 'application/json',
          },
          body: JSON.stringify({ email_address: email }),
        }
      );

      if (![200, 201].includes(tagResponse.status)) {
        console.error(
          `Kit tag assignment failed with status ${tagResponse.status}.`
        );
        return json(
          { error: 'Unable to complete your subscription. Please try again.' },
          502
        );
      }
    }

    const formId = Number(env.KIT_FORM_ID);
    if (env.KIT_FORM_ID && Number.isInteger(formId) && formId > 0) {
      const formResponse = await fetch(
        `https://api.kit.com/v4/forms/${formId}/subscribers`,
        {
          method: 'POST',
          headers: {
            'X-Kit-Api-Key': env.KIT_API_KEY,
            'content-type': 'application/json',
          },
          body: JSON.stringify({ email_address: email }),
        }
      );

      if (![200, 201].includes(formResponse.status)) {
        console.error(
          `Kit form assignment failed with status ${formResponse.status}.`
        );
        return json(
          { error: 'Unable to complete your subscription. Please try again.' },
          502
        );
      }
    }

    return json({ ok: true }, 200);
  } catch (error) {
    console.error('Kit subscription request failed.', error);
    return json({ error: 'Unable to subscribe right now. Please try again.' }, 502);
  }
};
