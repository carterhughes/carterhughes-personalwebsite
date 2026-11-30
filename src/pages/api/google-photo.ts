import type { APIRoute } from 'astro';

export const prerender = false;

const PHOTO_HOST = 'lh3.googleusercontent.com';

export const GET: APIRoute = async ({ url }) => {
  const photoUrl = url.searchParams.get('url');
  if (!photoUrl) {
    return new Response('Missing photo URL.', { status: 400 });
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(photoUrl);
  } catch {
    return new Response('Invalid photo URL.', { status: 400 });
  }

  if (
    parsedUrl.protocol !== 'https:' ||
    parsedUrl.hostname !== PHOTO_HOST ||
    !parsedUrl.pathname.startsWith('/pw/')
  ) {
    return new Response('Unsupported photo URL.', { status: 400 });
  }

  try {
    const response = await fetch(parsedUrl, {
      headers: {
        Accept: 'image/avif,image/webp,image/*,*/*;q=0.8',
        Referer: 'https://photos.google.com/',
        'User-Agent':
          'Mozilla/5.0 (compatible; carterhughes.dev photo proxy)',
      },
    });

    if (!response.ok) {
      console.error(
        `Failed to fetch Google Photos image: ${response.status} ${parsedUrl.pathname}`
      );
      return new Response('Photo temporarily unavailable.', { status: 502 });
    }

    const headers = new Headers({
      'Cache-Control':
        'public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800',
    });
    const contentType = response.headers.get('Content-Type');
    if (contentType?.startsWith('image/')) {
      headers.set('Content-Type', contentType);
    } else {
      console.error(
        `Google Photos returned unexpected content type: ${contentType}`
      );
      return new Response('Photo temporarily unavailable.', { status: 502 });
    }

    return new Response(await response.arrayBuffer(), { headers });
  } catch (error) {
    console.error('Error proxying Google Photos image:', error);
    return new Response('Photo temporarily unavailable.', { status: 502 });
  }
};
