import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_PATH = fileURLToPath(import.meta.url);
const OUTPUT_PATH = resolve(dirname(SCRIPT_PATH), '../src/data/reads.json');
const USER_ID = process.env.GOODREADS_USER_ID?.trim();
const RSS_KEY = process.env.GOODREADS_RSS_KEY?.trim();

const NAMED_ENTITIES = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  quot: '"',
};

function decodeEntities(value = '') {
  let decoded = value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');

  for (let pass = 0; pass < 3; pass += 1) {
    const next = decoded
      .replace(/&#x([\da-f]+);/gi, (_, codePoint) =>
        String.fromCodePoint(Number.parseInt(codePoint, 16))
      )
      .replace(/&#(\d+);/g, (_, codePoint) =>
        String.fromCodePoint(Number.parseInt(codePoint, 10))
      )
      .replace(/&(amp|apos|gt|lt|quot);/g, (_, entity) => NAMED_ENTITIES[entity]);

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
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function toNullableNumber(value, parser) {
  const parsed = parser(value, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

function toIsoDate(value) {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
}

function upscaleCoverUrl(url) {
  if (!url) return null;
  return url.replace(/\._S[XY]\d+_/gi, '');
}

function stripQueryParams(url) {
  if (!url) return '';

  try {
    const parsed = new URL(url);
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return url.split('?')[0];
  }
}

export function parseShelfXml(xml, fallbackShelf) {
  const items = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? [];

  return items.map((itemXml) => {
    const shelves = getTag(itemXml, 'user_shelves')
      .split(',')
      .map((shelf) => shelf.trim())
      .filter(Boolean);
    const rawCover =
      getTag(itemXml, 'book_large_image_url') ||
      getTag(itemXml, 'book_medium_image_url') ||
      getTag(itemXml, 'book_image_url');
    const rating = Number.parseInt(getTag(itemXml, 'user_rating'), 10);

    return {
      bookId: getTag(itemXml, 'book_id'),
      title: getTag(itemXml, 'title'),
      author: getTag(itemXml, 'author_name'),
      link: stripQueryParams(getTag(itemXml, 'link')),
      isbn: getTag(itemXml, 'isbn') || null,
      coverUrl: upscaleCoverUrl(rawCover),
      userRating: Number.isFinite(rating) ? Math.min(5, Math.max(0, rating)) : 0,
      averageRating: toNullableNumber(getTag(itemXml, 'average_rating'), Number.parseFloat),
      publishedYear: toNullableNumber(getTag(itemXml, 'book_published'), Number.parseInt),
      pages: toNullableNumber(getTag(itemXml, 'num_pages'), Number.parseInt),
      readAt: toIsoDate(getTag(itemXml, 'user_read_at')),
      addedAt: toIsoDate(getTag(itemXml, 'user_date_added')),
      shelves: shelves.length > 0 ? shelves : [fallbackShelf],
      review: stripHtml(getTag(itemXml, 'user_review')) || null,
    };
  });
}

async function fetchShelf(shelf) {
  const url = new URL(`https://www.goodreads.com/review/list_rss/${USER_ID}`);
  url.searchParams.set('shelf', shelf);
  url.searchParams.set('sort', shelf === 'read' ? 'date_read' : 'date_updated');
  url.searchParams.set('order', 'd');
  if (RSS_KEY) url.searchParams.set('key', RSS_KEY);

  const response = await fetch(url, {
    headers: {
      Accept: 'application/rss+xml, application/xml, text/xml',
      'User-Agent': 'carterhughes.dev-reads-sync/1.0 (+https://carterhughes.dev)',
    },
    signal: AbortSignal.timeout(20_000),
  });

  if (!response.ok) {
    throw new Error(`Goodreads RSS request failed for shelf "${shelf}": HTTP ${response.status}`);
  }

  const xml = await response.text();
  if (!/<rss(?:\s[^>]*)?>/i.test(xml)) {
    throw new Error(`Goodreads returned an invalid RSS response for shelf "${shelf}"`);
  }

  return parseShelfXml(xml, shelf);
}

async function hasValidFallback() {
  try {
    const fallback = JSON.parse(await readFile(OUTPUT_PATH, 'utf8'));
    return Array.isArray(fallback.currentlyReading) && Array.isArray(fallback.read);
  } catch {
    return false;
  }
}

export async function syncReads() {
  if (!USER_ID) {
    console.warn(
      'GOODREADS_USER_ID is not set; skipping remote sync and keeping the existing reads.json.'
    );
    return;
  }

  try {
    const [currentlyReading, read] = await Promise.all([
      fetchShelf('currently-reading'),
      fetchShelf('read'),
    ]);
    const payload = {
      updatedAt: new Date().toISOString(),
      source: 'goodreads-rss',
      counts: {
        currentlyReading: currentlyReading.length,
        read: read.length,
      },
      currentlyReading,
      read,
    };

    await mkdir(dirname(OUTPUT_PATH), { recursive: true });
    await writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
    console.log(
      `Synced Goodreads shelves to ${OUTPUT_PATH} (${currentlyReading.length} currently reading, ${read.length} read).`
    );
  } catch (error) {
    console.error('Goodreads sync failed:', error instanceof Error ? error.message : error);

    if (await hasValidFallback()) {
      console.warn('Retaining the existing src/data/reads.json fallback.');
      return;
    }

    process.exitCode = 1;
  }
}

if (process.argv[1] && resolve(process.argv[1]) === SCRIPT_PATH) {
  await syncReads();
}
