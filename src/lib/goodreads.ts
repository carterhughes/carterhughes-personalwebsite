import rawReads from '@/data/reads.json';

export interface GoodreadsBook {
  bookId: string;
  title: string;
  author: string;
  link: string;
  isbn: string | null;
  coverUrl: string | null;
  userRating: number;
  averageRating: number | null;
  publishedYear: number | null;
  pages: number | null;
  readAt: string | null;
  addedAt: string | null;
  shelves: string[];
  review: string | null;
}

export interface ReadsDataset {
  updatedAt: string | null;
  source: string;
  counts: {
    currentlyReading: number;
    read: number;
  };
  currentlyReading: GoodreadsBook[];
  read: GoodreadsBook[];
}

export function getReadsData(): ReadsDataset {
  return rawReads as ReadsDataset;
}

export function formatReadDate(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;

  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatSyncedAt(isoDate: string | null): string | null {
  if (!isoDate) return null;
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return null;

  return parsed.toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'America/New_York',
  });
}

export function formatStars(rating: number): string {
  if (!rating || rating < 1) return '';
  const clamped = Math.min(5, Math.max(1, Math.round(rating)));
  return '★'.repeat(clamped) + '☆'.repeat(5 - clamped);
}
