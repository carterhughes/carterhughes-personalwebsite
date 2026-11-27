export interface SpotifyEnvironment {
  SPOTIFY_CLIENT_ID?: string;
  SPOTIFY_CLIENT_SECRET?: string;
  SPOTIFY_REFRESH_TOKEN?: string;
}

export interface SpotifyImage {
  url: string;
  width: number | null;
  height: number | null;
}

export interface SpotifyEpisode {
  id: string;
  name: string;
  description: string;
  durationMs: number;
  externalUrl: string;
  image: SpotifyImage | null;
  releaseDate: string;
  showName: string;
}

export interface SpotifyShow {
  id: string;
  name: string;
  description: string;
  publisher: string;
  externalUrl: string;
  image: SpotifyImage | null;
  totalEpisodes: number;
}

export interface SpotifyPodcasts {
  configured: boolean;
  currentlyPlaying: SpotifyEpisode | null;
  recentlyPlayed: SpotifyEpisode[];
  shows: SpotifyShow[];
  cachedAt: string | null;
  error: string | null;
}

interface TokenResponse {
  access_token: string;
}

interface SpotifyEpisodeResponse {
  id: string;
  name: string;
  description: string;
  duration_ms: number;
  external_urls: { spotify: string };
  images: SpotifyImage[];
  release_date: string;
  show: {
    name: string;
  };
}

interface CurrentlyPlayingResponse {
  is_playing: boolean;
  currently_playing_type: string;
  item: SpotifyEpisodeResponse | null;
}

interface RecentlyPlayedResponse {
  items: Array<{
    type: string;
    track: SpotifyEpisodeResponse & { type?: string };
  }>;
}

interface ShowsResponse {
  items: Array<{
    show: {
      id: string;
      name: string;
      description: string;
      publisher: string;
      external_urls: { spotify: string };
      images: SpotifyImage[];
      total_episodes: number;
    };
  }>;
}

const CACHE_URL = 'https://carterhughes.dev/api/spotify-cache';
const CACHE_SECONDS = 600;

function unavailable(message: string): SpotifyPodcasts {
  return {
    configured: false,
    currentlyPlaying: null,
    recentlyPlayed: [],
    shows: [],
    cachedAt: null,
    error: message,
  };
}

function normalizeImage(images: SpotifyImage[]): SpotifyImage | null {
  return images.reduce<SpotifyImage | null>((best, image) => {
    if (!best) return image;
    return (image.width ?? 0) > (best.width ?? 0) ? image : best;
  }, null);
}

function normalizeEpisode(episode: SpotifyEpisodeResponse): SpotifyEpisode {
  return {
    id: episode.id,
    name: episode.name,
    description: episode.description,
    durationMs: episode.duration_ms,
    externalUrl: episode.external_urls.spotify,
    image: normalizeImage(episode.images),
    releaseDate: episode.release_date,
    showName: episode.show.name,
  };
}

async function getAccessToken(env: Required<SpotifyEnvironment>): Promise<string> {
  const credentials = btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`);
  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: env.SPOTIFY_REFRESH_TOKEN,
    }),
  });

  if (!response.ok) {
    throw new Error(`Spotify token request failed with status ${response.status}.`);
  }

  const token = (await response.json()) as TokenResponse;
  if (!token.access_token) {
    throw new Error('Spotify token response did not include an access token.');
  }
  return token.access_token;
}

async function spotifyGet<T>(path: string, accessToken: string): Promise<T | null> {
  const response = await fetch(`https://api.spotify.com/v1${path}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (response.status === 204) return null;
  if (!response.ok) {
    throw new Error(`Spotify request ${path} failed with status ${response.status}.`);
  }
  return (await response.json()) as T;
}

function cloudflareCache(): Cache | undefined {
  const cacheStorage = globalThis.caches as typeof globalThis.caches & { default?: Cache };
  return cacheStorage?.default;
}

export async function getSpotifyPodcasts(env: SpotifyEnvironment): Promise<SpotifyPodcasts> {
  const missing = ['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET', 'SPOTIFY_REFRESH_TOKEN'].filter(
    (key) => !env[key as keyof SpotifyEnvironment],
  );

  if (missing.length > 0) {
    return unavailable(`Spotify is not configured. Missing: ${missing.join(', ')}.`);
  }

  const cache = cloudflareCache();
  const cacheRequest = new Request(CACHE_URL);
  if (cache) {
    const cached = await cache.match(cacheRequest);
    if (cached) {
      return (await cached.json()) as SpotifyPodcasts;
    }
  }

  try {
    const accessToken = await getAccessToken(env as Required<SpotifyEnvironment>);
    const [current, recent, savedShows] = await Promise.all([
      spotifyGet<CurrentlyPlayingResponse>(
        '/me/player/currently-playing?additional_types=episode',
        accessToken,
      ),
      spotifyGet<RecentlyPlayedResponse>(
        '/me/player/recently-played?limit=20&additional_types=episode',
        accessToken,
      ),
      spotifyGet<ShowsResponse>('/me/shows?limit=12', accessToken),
    ]);

    const currentEpisode =
      current?.currently_playing_type === 'episode' && current.item
        ? normalizeEpisode(current.item)
        : null;

    const result: SpotifyPodcasts = {
      configured: true,
      currentlyPlaying: current?.is_playing ? currentEpisode : null,
      recentlyPlayed:
        recent?.items
          .filter(({ track }) => track.type === 'episode')
          .map(({ track }) => normalizeEpisode(track))
          .slice(0, 10) ?? [],
      shows:
        savedShows?.items.map(({ show }) => ({
          id: show.id,
          name: show.name,
          description: show.description,
          publisher: show.publisher,
          externalUrl: show.external_urls.spotify,
          image: normalizeImage(show.images),
          totalEpisodes: show.total_episodes,
        })) ?? [],
      cachedAt: new Date().toISOString(),
      error: null,
    };

    if (cache) {
      await cache.put(
        cacheRequest,
        new Response(JSON.stringify(result), {
          headers: {
            'Content-Type': 'application/json',
            'Cache-Control': `public, max-age=${CACHE_SECONDS}`,
          },
        }),
      );
    }

    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown Spotify error.';
    console.error('Unable to load Spotify podcast data:', error);
    return {
      ...unavailable(message),
      configured: true,
    };
  }
}
