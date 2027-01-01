/// <reference types="astro/client" />

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch(statements: D1PreparedStatement[]): Promise<unknown[]>;
  exec(query: string): Promise<{ count: number; duration: number }>;
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = unknown>(column?: string): Promise<T | null>;
  all<T = unknown>(): Promise<{ results: T[] }>;
  run(): Promise<{ success: boolean; meta: unknown }>;
}

interface ImportMetaEnv {
  readonly KIT_API_KEY?: string;
  readonly KIT_SUBSCRIBERS_URL?: string;
  readonly KIT_TAG_ID?: string;
  readonly KIT_FORM_ID?: string;
  readonly ANALYTICS_DB?: D1Database;
  readonly ADMIN_ANALYTICS_TOKEN?: string;
  readonly SPOTIFY_CLIENT_ID?: string;
  readonly SPOTIFY_CLIENT_SECRET?: string;
  readonly SPOTIFY_REFRESH_TOKEN?: string;
}

declare module 'cloudflare:workers' {
  export const env: ImportMetaEnv;
}

declare namespace App {
  interface Locals {
    adminBypass: boolean;
  }
}

