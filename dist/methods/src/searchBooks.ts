import { auth } from '@mindstudio-ai/agent';
import { searchGutendex, formatAuthors } from './common/gutendex';

export interface BookSearchResult {
  gutenbergId: string;
  title: string;
  author: string;
  language: string;
}

// Free-text search through Gutendex. Searches both author names and
// titles in one query — readers don't have to specify which.
//
// Limited to authenticated users so the endpoint isn't a bare
// pass-through that random scripts could hammer.
export async function searchBooks(input: { query: string }): Promise<{
  results: BookSearchResult[];
}> {
  if (!auth.userId) {
    throw new Error('You must be signed in to search the catalogue.');
  }

  const query = (input.query ?? '').trim();
  if (!query) return { results: [] };

  try {
    const books = await searchGutendex(query, 24);

    const results: BookSearchResult[] = books.map(b => ({
      gutenbergId: String(b.id),
      title: b.title || 'An untitled work',
      author: formatAuthors(b.authors),
      language: (b.languages?.[0] ?? '').toUpperCase() || '—',
    }));

    return { results };
  } catch (err) {
    console.error('searchBooks: catalogue search failed', err);
    throw new Error('The catalogue is unreachable at the moment. Try again in a moment.');
  }
}
