/// <reference types="astro/client" />

interface LinkClicksNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
}

interface ImportMetaEnv {
  readonly KIT_API_KEY?: string;
  readonly KIT_SUBSCRIBERS_URL?: string;
  readonly KIT_TAG_ID?: string;
  readonly KIT_FORM_ID?: string;
  readonly LINK_CLICKS?: LinkClicksNamespace;
  readonly SPOTIFY_CLIENT_ID?: string;
  readonly SPOTIFY_CLIENT_SECRET?: string;
  readonly SPOTIFY_REFRESH_TOKEN?: string;
}

declare module 'cloudflare:workers' {
  export const env: ImportMetaEnv;
}

