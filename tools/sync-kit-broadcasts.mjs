import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_PATH = fileURLToPath(import.meta.url);
const DEFAULT_BROADCASTS_URL = 'https://api.kit.com/v4/broadcasts';
const DEFAULT_FEED_URL = 'https://carterhughes.dev/newsletter.xml';
const TOKENS_PATH = resolve(dirname(SCRIPT_PATH), '../src/styles/tokens.css');

try {
  process.loadEnvFile('.env');
} catch (error) {
  if (error?.code !== 'ENOENT') {
    throw error;
  }
}

function envFlag(name) {
  return String(process.env[name] ?? '').toLowerCase() === 'true';
}

function decodeEntities(value = '') {
  const entities = {
    amp: '&',
    apos: "'",
    gt: '>',
    lt: '<',
    quot: '"',
  };
  let decoded = value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  for (let pass = 0; pass < 3; pass += 1) {
    const next = decoded
      .replace(/&#x([\da-f]+);/gi, (_, hex) =>
        String.fromCodePoint(Number.parseInt(hex, 16))
      )
      .replace(/&#(\d+);/g, (_, decimal) =>
        String.fromCodePoint(Number.parseInt(decimal, 10))
      )
      .replace(/&(amp|apos|gt|lt|quot);/g, (_, name) => entities[name]);
    if (next === decoded) break;
    decoded = next;
  }
  return decoded.trim();
}

function getTag(xml, tag) {
  const match = xml.match(
    new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, 'i')
  );
  return match ? decodeEntities(match[1]) : '';
}

function stripHtml(value = '') {
  return decodeEntities(value)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getContentKind(link) {
  if (/\/blog\//.test(link)) return 'Writing';
  if (/\/projects\//.test(link)) return 'Project';
  if (/\/presentations\//.test(link)) return 'Presentation';
  return 'Newsletter';
}

function openPreview(previewPath) {
  if (process.platform === 'win32') {
    spawn('cmd.exe', ['/c', 'start', '', previewPath], {
      detached: true,
      stdio: 'ignore',
      shell: false,
    }).unref();
  } else if (process.platform === 'darwin') {
    spawn('open', [previewPath], { detached: true, stdio: 'ignore' }).unref();
  } else {
    spawn('xdg-open', [previewPath], { detached: true, stdio: 'ignore' }).unref();
  }
}

async function writePreview(content) {
  const previewPath = resolve(
    process.env.KIT_PREVIEW_HTML_PATH?.trim() || '.tmp/kit-broadcast-preview.html'
  );
  await mkdir(dirname(previewPath), { recursive: true });
  const faviconPath = resolve(
    process.env.KIT_PREVIEW_FAVICON_PATH?.trim() ||
      'public/favicon-light-72.webp'
  );
  let embeddedContent = content;
  try {
    const favicon = await readFile(faviconPath);
    embeddedContent = embeddedContent.replaceAll(
      'https://carterhughes.dev/favicon-light-72.webp',
      `data:image/webp;base64,${favicon.toString('base64')}`
    );
  } catch (error) {
    console.warn(
      `Could not embed the preview favicon: ${
        error instanceof Error ? error.message : error
      }`
    );
  }
  const preview = [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>Kit broadcast preview</title>',
    '</head>',
    '<body style="margin:0;">',
    embeddedContent
      .replaceAll('{{ unsubscribe_url }}', '#unsubscribe')
      .replaceAll(
        'https://carterhughes.dev/unsubscribe/?email={{ subscriber.email_address }}',
        '#unsubscribe'
      ),
    '</body>',
    '</html>',
  ].join('');
  await writeFile(previewPath, preview, 'utf8');
  console.log(`Preview saved to ${previewPath}`);

  if (envFlag('OPEN_PREVIEW')) openPreview(previewPath);
}

async function parseTokens() {
  const css = await readFile(TOKENS_PATH, 'utf8');
  const rootMatch = css.match(/:root\s*\{([\s\S]*?)\}/);
  const definitions = new Map();
  for (const match of rootMatch?.[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g) ?? []) {
    definitions.set(match[1], match[2].trim());
  }

  const resolveValue = (value, seen = new Set()) => {
    const variable = value.match(/^var\((--[\w-]+)(?:,\s*([^)]+))?\)$/);
    if (!variable || seen.has(variable[1])) return variable?.[2] ?? value;
    return resolveValue(definitions.get(variable[1]) ?? variable[2] ?? value, new Set([...seen, variable[1]]));
  };

  const token = (name, fallback) => resolveValue(definitions.get(name) ?? fallback);
  return {
    background: token('--color-background', '#ebe5d3'),
    surface: token('--color-surface', '#f7f3e5'),
    raised: token('--color-surface-raised', '#ddd5bb'),
    text: token('--color-text', '#26281f'),
    muted: token('--color-text-muted', '#55584b'),
    border: token('--color-border', '#aaa68f'),
    primary: token('--color-primary', '#28543a'),
    primaryStrong: token('--color-primary-strong', '#1f442e'),
    secondary: token('--color-secondary', '#315f78'),
    fontDisplay: token('--font-display', 'Georgia, serif'),
    fontSans: token('--font-sans', 'Arial, sans-serif'),
  };
}

async function fetchFeed(feedUrl) {
  const response = await fetch(feedUrl, {
    headers: { Accept: 'application/rss+xml, application/xml, text/xml' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    throw new Error(`Newsletter feed request failed: HTTP ${response.status}`);
  }
  const xml = await response.text();
  const itemXmls = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? [];

  return itemXmls.map((itemXml) => {
    const guid = getTag(itemXml, 'guid');
    const link = getTag(itemXml, 'link');
    return {
      guid: guid || link,
      title: getTag(itemXml, 'title'),
      link,
      description: stripHtml(getTag(itemXml, 'description')),
      pubDate: getTag(itemXml, 'pubDate'),
    };
  }).filter((item) => item.guid && item.title && item.link);
}

async function getExistingBroadcastMarkers(broadcastsUrl, apiKey) {
  const markers = new Set();
  const draftsByMarker = new Map();
  let after = '';
  let ignoredTestBroadcasts = 0;

  do {
    const url = new URL(broadcastsUrl);
    url.searchParams.set('per_page', '1000');
    if (after) url.searchParams.set('after', after);

    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'X-Kit-Api-Key': apiKey,
      },
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      throw new Error(`Kit broadcasts request failed: HTTP ${response.status}`);
    }

    const json = await response.json();
    const broadcasts = Array.isArray(json) ? json : json.broadcasts ?? json.data ?? [];
    for (const broadcast of broadcasts) {
      const description = String(broadcast.description ?? '');
      const subject = String(broadcast.subject ?? broadcast.name ?? '');
      const isTestBroadcast =
        /^test:/im.test(description) ||
        /^\[TEST\]\s/im.test(subject);
      if (isTestBroadcast) {
        ignoredTestBroadcasts += 1;
        continue;
      }

      const guid = description.match(/(?:^|\n)guid:\s*(.+)$/im)?.[1]?.trim();
      const urlMarker = description.match(/(?:^|\n)url:\s*(.+)$/im)?.[1]?.trim();
      if (guid) markers.add(`guid:${guid}`);
      if (urlMarker) markers.add(`url:${urlMarker}`);

      if (subject) markers.add(`subject:${subject}`);
      if (String(broadcast.status ?? '').toLowerCase() === 'draft' && broadcast.id) {
        for (const marker of [
          guid ? `guid:${guid}` : '',
          urlMarker ? `url:${urlMarker}` : '',
          subject ? `subject:${subject}` : '',
        ].filter(Boolean)) {
          draftsByMarker.set(marker, broadcast.id);
        }
      }
    }

    after =
      json.pagination?.after ??
      json.meta?.pagination?.after ??
      json.data?.pagination?.after ??
      '';
  } while (after);

  if (ignoredTestBroadcasts > 0) {
    console.log(
      `Ignoring ${ignoredTestBroadcasts} test broadcast(s) during live deduplication.`
    );
  }

  return { markers, draftsByMarker };
}

function buildEmailHtml(item, tokens) {
  const title = escapeHtml(item.title);
  const summary = escapeHtml(item.description);
  const link = escapeHtml(item.link);
  const kind = getContentKind(item.link);

  return [
    '<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">' + summary + '</div>',
    '<div style="margin:0;padding:32px 16px;background:' + tokens.background + ';font-family:' + tokens.fontSans + ';color:' + tokens.text + ';">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:640px;margin:0 auto;">',
    '<tr><td style="padding:0 0 14px;">',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">',
    '<tr>',
    '<td width="44" valign="middle" style="width:44px;padding:0 10px 0 0;"><img src="https://carterhughes.dev/favicon-light-72.webp" width="34" height="34" alt="" style="display:block;width:34px;height:34px;border:0;border-radius:50%;object-fit:cover;"></td>',
    '<td valign="middle" style="font-family:' + tokens.fontDisplay + ';font-size:20px;font-weight:700;line-height:1.2;color:' + tokens.primaryStrong + ';"><a href="https://carterhughes.dev/" style="color:' + tokens.primaryStrong + ';text-decoration:underline;text-underline-offset:3px;">Carter Hughes</a></td>',
    '</tr></table>',
    '</td></tr>',
    '<tr><td style="height:3px;line-height:3px;background:' + tokens.primary + ';">&nbsp;</td></tr>',
    '<tr><td style="background:' + tokens.surface + ';border:1px solid ' + tokens.border + ';border-top:0;padding:36px 40px 32px;">',
    '<p style="margin:0 0 12px;font-family:' + tokens.fontSans + ';font-size:12px;font-weight:700;line-height:1.4;letter-spacing:0.12em;text-transform:uppercase;color:' + tokens.secondary + ';">' + kind + '</p>',
    '<h1 style="margin:0 0 18px;font-family:' + tokens.fontDisplay + ';font-size:32px;font-weight:700;line-height:1.18;letter-spacing:-0.02em;color:' + tokens.primaryStrong + ';"><a href="' + link + '" style="color:' + tokens.primaryStrong + ';text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px;">' + title + '</a></h1>',
    '<p style="margin:0 0 28px;font-family:' + tokens.fontSans + ';font-size:17px;line-height:1.65;color:' + tokens.text + ';">' + summary + '</p>',
    '<a href="' + link + '" style="display:inline-block;background:' + tokens.primary + ';border:1px solid ' + tokens.primaryStrong + ';border-radius:3px;padding:13px 20px;font-family:' + tokens.fontSans + ';font-size:15px;font-weight:700;line-height:1.2;color:#ffffff;text-decoration:none;">Read the post</a>',
    '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:32px;">',
    '<tr><td style="border-top:1px solid ' + tokens.border + ';padding-top:16px;font-family:' + tokens.fontSans + ';font-size:12px;line-height:1.6;color:' + tokens.muted + ';">You’re receiving this newsletter from <a href="https://carterhughes.dev/" style="color:' + tokens.secondary + ';font-weight:700;text-decoration:underline;">carterhughes.dev</a>.<br><a href="https://carterhughes.dev/unsubscribe/?email={{ subscriber.email_address }}" style="color:' + tokens.secondary + ';font-weight:700;text-decoration:underline;">Unsubscribe</a></td></tr>',
    '</table>',
    '</td></tr>',
    '</table>',
    '</div>',
  ].join('');
}

function parseLimit(value) {
  if (!value) return null;
  const limit = Number.parseInt(value, 10);
  return Number.isInteger(limit) && limit > 0 ? limit : null;
}

async function main() {
  const apiKey = process.env.KIT_API_KEY;
  if (!apiKey) throw new Error('KIT_API_KEY is required.');

  const broadcastsUrl =
    process.env.KIT_BROADCASTS_URL || DEFAULT_BROADCASTS_URL;
  const feedUrl = process.env.NEWSLETTER_FEED_URL || DEFAULT_FEED_URL;
  console.log(
    `Kit sync mode: ${
      envFlag('DRY_RUN')
        ? 'dry run'
        : envFlag('DRAFT_ONLY')
          ? 'draft only'
          : envFlag('TEST_MODE')
            ? 'test broadcast'
            : 'production broadcast'
    }`
  );
  const testTagId = process.env.KIT_TEST_TAG_ID?.trim();
  if (envFlag('TEST_MODE') && !testTagId) {
    throw new Error('TEST_MODE requires KIT_TEST_TAG_ID.');
  }
  const tagId = testTagId || process.env.KIT_TAG_ID?.trim();
  if (!tagId || !Number.isInteger(Number(tagId))) {
    throw new Error('KIT_TEST_TAG_ID or KIT_TAG_ID must be a positive integer.');
  }

  const items = await fetchFeed(feedUrl);
  const tokens = await parseTokens();
  const onlyGuid = process.env.ONLY_GUID?.trim();
  const onlyUrl = process.env.ONLY_URL?.trim();
  const limit = parseLimit(process.env.LIMIT);

  let selected = items.filter((item) =>
    (!onlyGuid || item.guid === onlyGuid) &&
    (!onlyUrl || item.link === onlyUrl)
  );
  if (limit) selected = selected.slice(0, limit);

  const existing = envFlag('SKIP_DEDUP')
    ? { markers: new Set(), draftsByMarker: new Map() }
    : await getExistingBroadcastMarkers(broadcastsUrl, apiKey);

  const templateId = process.env.KIT_EMAIL_TEMPLATE_ID?.trim();
  const fromEmail = process.env.KIT_FROM_EMAIL?.trim();
  const draftOnly = envFlag('DRAFT_ONLY');
  const testMode = Boolean(testTagId);
  const configuredDelayMinutes = Number.parseInt(
    process.env.KIT_SCHEDULE_DELAY_MINUTES ?? '0',
    10
  );
  const sendAt = draftOnly
    ? null
    : new Date(
        Date.now() +
          (Number.isFinite(configuredDelayMinutes) && configuredDelayMinutes > 0
            ? configuredDelayMinutes
            : 1) *
            60_000
      ).toISOString();

  let created = 0;
  let previewWritten = false;
  for (const item of selected) {
    const subjectBase = item.title;
    const subject = testMode ? `[TEST] ${subjectBase}` : subjectBase;
    if (!envFlag('SKIP_DEDUP')) {
      if (
        existing.markers.has(`guid:${item.guid}`) ||
        existing.markers.has(`url:${item.link}`) ||
        existing.markers.has(`subject:${subjectBase}`) ||
        existing.markers.has(`subject:${subject}`)
      ) {
        const draftId =
          existing.draftsByMarker.get(`guid:${item.guid}`) ??
          existing.draftsByMarker.get(`url:${item.link}`) ??
          existing.draftsByMarker.get(`subject:${subjectBase}`) ??
          existing.draftsByMarker.get(`subject:${subject}`);
        if (draftId && !draftOnly) {
          if (envFlag('DRY_RUN')) {
            console.log(`Would schedule existing draft: ${draftId} (${item.guid})`);
            continue;
          }
          const updatePayload = {
            public: !testMode,
            published_at: new Date().toISOString(),
            send_at: sendAt,
          };
          const updateResponse = await fetch(`${broadcastsUrl}/${draftId}`, {
            method: 'PUT',
            headers: {
              Accept: 'application/json',
              'Content-Type': 'application/json',
              'X-Kit-Api-Key': apiKey,
            },
            body: JSON.stringify(updatePayload),
            signal: AbortSignal.timeout(30_000),
          });
          if (!updateResponse.ok) {
            const detail = await updateResponse.text();
            throw new Error(
              `Kit broadcast PUT failed: HTTP ${updateResponse.status} ${detail}`
            );
          }
          created += 1;
          console.log(`Scheduled existing Kit draft: ${item.guid}`);
        } else {
          console.log(`Skipping duplicate: ${item.guid}`);
        }
        continue;
      }
    }

    const description = [
      testMode ? 'test:' : '',
      `guid:${item.guid}`,
      `url:${item.link}`,
    ].filter(Boolean).join('\n');

    const payload = {
      subject,
      preview_text: item.description,
      content: buildEmailHtml(item, tokens),
      description,
      public: !testMode,
      published_at: new Date().toISOString(),
      send_at: sendAt,
      subscriber_filter: [
        {
          all: [
            {
              type: 'tag',
              ids: [Number.parseInt(tagId, 10)],
            },
          ],
          any: null,
          none: null,
        },
      ],
    };
    if (templateId && Number.isInteger(Number(templateId))) {
      payload.email_template_id = Number(templateId);
    }
    if (fromEmail) {
      payload.email_address = fromEmail;
    }

    if (envFlag('DRY_RUN')) {
      console.log(JSON.stringify(payload, null, 2));
      if (!previewWritten) {
        await writePreview(payload.content);
        previewWritten = true;
      }
      continue;
    }

    const response = await fetch(broadcastsUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-Kit-Api-Key': apiKey,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30_000),
    });
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Kit broadcast POST failed: HTTP ${response.status} ${detail}`);
    }
    created += 1;
    console.log(`Created Kit broadcast: ${item.guid}`);
  }

  console.log(`Processed ${selected.length} feed item(s); created ${created}.`);
}

if (process.argv[1] && resolve(process.argv[1]) === SCRIPT_PATH) {
  await main();
}
