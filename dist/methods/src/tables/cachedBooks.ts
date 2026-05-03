import { db } from '@mindstudio-ai/agent';

// Shared, immutable cache of fetched and processed Gutenberg books.
// One row per `gutenberg_id`, ever. Populated on the first user's import
// of a given book and reused for every subsequent reader who files it.
//
// `raw_text` and `cleaned_markdown` can be sizeable (up to a few MB for
// big novels). Never filter or sort on those columns.
export interface CachedBook {
  gutenberg_id: string;
  title: string;
  author: string;
  language: string;
  raw_text: string;
  cleaned_markdown: string;
  fetched_at: number;
  source_url: string;
}

export const CachedBooks = db.defineTable<CachedBook>('cached_books', {
  unique: [['gutenberg_id']],
});
