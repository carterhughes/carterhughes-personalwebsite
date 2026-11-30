export interface SharedAlbumPhoto {
  id: string;
  src: string;
  fullSrc: string;
}

export interface GetSharedAlbumPhotosOptions {
  limit?: number;
  thumbParams?: string;
  fullParams?: string;
  ttlMs?: number;
}

const PHOTO_URL_REGEX =
  /https:\/\/lh3\.googleusercontent\.com\/pw\/[A-Za-z0-9\-_]+/g;
const MEDIA_ENTRY_REGEX =
  /\["AF1Qip[A-Za-z0-9_-]+",\["(https:\/\/lh3\.googleusercontent\.com\/pw\/[A-Za-z0-9\-_]+)"/g;
const VIDEO_METADATA_KEY = '"76647426":';

const DEFAULT_TTL_MS = 60 * 60 * 1000;

const albumCache = new Map<
  string,
  { expiresAt: number; baseUrls: string[] }
>();

export function formatGooglePhotoUrl(baseUrl: string, params: string): string {
  const cleanBase = baseUrl.split('=')[0];
  const cleanParams = params.replace(/^=+/, '');
  return `${cleanBase}=${cleanParams}`;
}

function extractPhotoBaseUrls(html: string): string[] {
  const entries = Array.from(html.matchAll(MEDIA_ENTRY_REGEX));
  const candidates =
    entries.length > 0
      ? entries
          .filter((entry, index) => {
            const start = entry.index ?? 0;
            const end = entries[index + 1]?.index ?? html.length;
            return !html.slice(start, end).includes(VIDEO_METADATA_KEY);
          })
          .map((entry) => entry[1])
      : (html.match(PHOTO_URL_REGEX) ?? []);

  return Array.from(
    new Set(candidates.map((url) => url.split('=')[0]))
  );
}

export async function getSharedAlbumPhotos(
  albumUrl: string | undefined,
  options: GetSharedAlbumPhotosOptions = {}
): Promise<{
  baseUrls: string[];
  photos: SharedAlbumPhoto[];
}> {
  if (!albumUrl) {
    return { baseUrls: [], photos: [] };
  }

  const {
    limit = 12,
    thumbParams = 'w800-h800-c',
    fullParams = 'w1600',
    ttlMs = DEFAULT_TTL_MS,
  } = options;

  const now = Date.now();
  const cached = albumCache.get(albumUrl);
  let baseUrls = cached?.baseUrls ?? [];

  if (!cached || cached.expiresAt <= now) {
    try {
      const response = await fetch(albumUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (compatible; carterhughes.dev shared album fetcher)',
        },
      });

      if (!response.ok) {
        console.error(`Failed to fetch shared album: ${response.status}`);
      } else {
        const html = await response.text();
        baseUrls = extractPhotoBaseUrls(html);
        albumCache.set(albumUrl, {
          expiresAt: now + ttlMs,
          baseUrls,
        });
      }
    } catch (error) {
      console.error('Error fetching Google Photos shared album:', error);
    }
  }

  const photos: SharedAlbumPhoto[] = baseUrls
    .slice(0, limit)
    .map((baseUrl, index) => ({
      id: `album-photo-${index + 1}`,
      src: formatGooglePhotoUrl(baseUrl, thumbParams),
      fullSrc: formatGooglePhotoUrl(baseUrl, fullParams),
    }));

  return { baseUrls, photos };
}
