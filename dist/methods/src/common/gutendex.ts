// Helpers for talking to Gutendex (https://gutendex.com), a free public
// JSON API mirroring Project Gutenberg's catalog. Gutendex is the
// sanctioned path for programmatic access to Gutenberg metadata.

const GUTENDEX_BASE = 'https://gutendex.com';

export interface GutendexAuthor {
  name: string;
  birth_year?: number | null;
  death_year?: number | null;
}

export interface GutendexBook {
  id: number;
  title: string;
  authors: GutendexAuthor[];
  languages: string[];
  formats: Record<string, string>;
  download_count?: number;
}

export interface GutendexSearchResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: GutendexBook[];
}

// Format an author list into a single human-readable byline.
// Multiple authors are joined with " & "; empty authors become "Unknown".
//
// Gutendex returns names in "Last, First" form; we flip to "First Last".
export function formatAuthors(authors: GutendexAuthor[] | null | undefined): string {
  if (!authors || authors.length === 0) return 'Unknown';
  return authors
    .map(a => {
      const name = a.name?.trim();
      if (!name) return null;
      // "Dostoevsky, Fyodor" → "Fyodor Dostoevsky"
      const parts = name.split(',').map(s => s.trim()).filter(Boolean);
      if (parts.length === 2) return `${parts[1]} ${parts[0]}`;
      return name;
    })
    .filter((s): s is string => Boolean(s))
    .join(' & ') || 'Unknown';
}

// Pick the best plain-text URL from a Gutendex formats object.
// We prefer UTF-8, fall back to ASCII, and skip any URLs containing
// `.zip` (we want raw text, not archives).
export function pickPlainTextUrl(formats: Record<string, string> | undefined): string | null {
  if (!formats) return null;

  const candidates: Array<[string, string]> = [];

  for (const [mime, url] of Object.entries(formats)) {
    if (!url || url.endsWith('.zip')) continue;
    if (mime.startsWith('text/plain')) {
      candidates.push([mime, url]);
    }
  }

  if (candidates.length === 0) return null;

  // Prefer utf-8, then ascii, then anything else
  candidates.sort(([a], [b]) => {
    const score = (m: string) => {
      if (m.includes('utf-8')) return 0;
      if (m.includes('us-ascii')) return 1;
      return 2;
    };
    return score(a) - score(b);
  });

  return candidates[0][1];
}

export async function fetchGutendexBook(gutenbergId: string): Promise<GutendexBook> {
  const url = `${GUTENDEX_BASE}/books/${encodeURIComponent(gutenbergId)}`;
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  });

  if (!res.ok) {
    if (res.status === 404) {
      throw new Error(`Project Gutenberg book ${gutenbergId} was not found in the catalogue.`);
    }
    throw new Error(`Catalogue lookup failed (HTTP ${res.status}).`);
  }

  return (await res.json()) as GutendexBook;
}

export async function searchGutendex(query: string, limit = 24): Promise<GutendexBook[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  const url = `${GUTENDEX_BASE}/books?search=${encodeURIComponent(trimmed)}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });

  if (!res.ok) {
    throw new Error(`Catalogue search failed (HTTP ${res.status}).`);
  }

  const json = (await res.json()) as GutendexSearchResponse;
  return (json.results ?? []).slice(0, limit);
}
