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
  episodeSource: 'recently-played' | 'saved-shows';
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
  type?: string;
  show?: {
    name: string;
  };
}

interface CurrentlyPlayingResponse {
  is_playing: boolean;
  currently_playing_type: string;
  item: unknown;
}

interface RecentlyPlayedResponse {
  items: Array<{
    track: unknown;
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

interface ShowEpisodesResponse {
  items: SpotifyEpisodeResponse[];
}

const CACHE_URL = 'https://carterhughes.dev/api/spotify-cache-v2';
const CACHE_SECONDS = 600;

function unavailable(message: string): SpotifyPodcasts {
  return {
    configured: false,
    currentlyPlaying: null,
    recentlyPlayed: [],
    episodeSource: 'recently-played',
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

function isSpotifyEpisodeResponse(value: unknown): value is SpotifyEpisodeResponse {
  if (!value || typeof value !== 'object') return false;

  const episode = value as Partial<SpotifyEpisodeResponse>;
  return (
    typeof episode.id === 'string' &&
    typeof episode.name === 'string' &&
    typeof episode.description === 'string' &&
    typeof episode.duration_ms === 'number' &&
    typeof episode.release_date === 'string' &&
    typeof episode.external_urls?.spotify === 'string' &&
    Array.isArray(episode.images)
  );
}

function normalizeEpisode(
  episode: SpotifyEpisodeResponse,
  savedShowName?: string,
): SpotifyEpisode {
  const showName = savedShowName ?? episode.show?.name;
  if (!showName) {
    throw new Error(`Spotify episode "${episode.id}" did not include a show name.`);
  }

  return {
    id: episode.id,
    name: episode.name,
    description: episode.description,
    durationMs: episode.duration_ms,
    externalUrl: episode.external_urls.spotify,
    image: normalizeImage(episode.images),
    releaseDate: episode.release_date,
    showName,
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
      current?.currently_playing_type === 'episode' &&
      isSpotifyEpisodeResponse(current.item) &&
      current.item.show
        ? normalizeEpisode(current.item)
        : null;

    const recentEpisodes =
      recent?.items
        .map(({ track }) => track)
        .filter(
          (track): track is SpotifyEpisodeResponse =>
            isSpotifyEpisodeResponse(track) &&
            track.type === 'episode' &&
            Boolean(track.show),
        )
        .map((episode) => normalizeEpisode(episode)) ?? [];

    let fallbackEpisodes: SpotifyEpisode[] = [];
    if (recentEpisodes.length === 0 && savedShows?.items.length) {
      const fallbackResults = await Promise.allSettled(
        savedShows.items.slice(0, 6).map(async ({ show }) => {
          const episodes = await spotifyGet<ShowEpisodesResponse>(
            `/shows/${encodeURIComponent(show.id)}/episodes?limit=2`,
            accessToken,
          );

          return (episodes?.items ?? [])
            .filter(isSpotifyEpisodeResponse)
            .map((episode) => normalizeEpisode(episode, show.name));
        }),
      );

      fallbackResults.forEach((result) => {
        if (result.status === 'rejected') {
          console.warn('Unable to load latest Spotify show episodes:', result.reason);
        }
      });

      fallbackEpisodes = fallbackResults
        .filter(
          (result): result is PromiseFulfilledResult<SpotifyEpisode[]> =>
            result.status === 'fulfilled',
        )
        .flatMap(({ value }) => value)
        .filter(
          (episode, index, episodes) =>
            episodes.findIndex((candidate) => candidate.id === episode.id) === index,
        )
        .sort((a, b) => b.releaseDate.localeCompare(a.releaseDate))
        .slice(0, 8);
    }

    const result: SpotifyPodcasts = {
      configured: true,
      currentlyPlaying: current?.is_playing ? currentEpisode : null,
      recentlyPlayed:
        recentEpisodes.length > 0 ? recentEpisodes.slice(0, 8) : fallbackEpisodes,
      episodeSource: recentEpisodes.length > 0 ? 'recently-played' : 'saved-shows',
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
