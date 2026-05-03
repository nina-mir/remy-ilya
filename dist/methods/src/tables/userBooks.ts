import { db, type User } from '@mindstudio-ai/agent';

// The reader's personal copy of a book they've filed. Edits live here;
// the cached source text is never modified.
//
// `[user_id, gutenberg_id]` is unique so a reader can't accidentally
// file the same book twice.
//
// `status` walks: pending → fetching_metadata → fetching_text → processing → ready
// (or 'failed' with a status_message at any point).
//
// Title and author are denormalized from cached_books for fast list
// rendering without joining; they're populated as soon as Gutendex
// metadata comes back (early in the pipeline) so the library shows
// real names even while the text is still being fetched.
export type UserBookStatus =
  | 'pending'
  | 'fetching_metadata'
  | 'fetching_text'
  | 'processing'
  | 'ready'
  | 'failed';

export interface UserBook {
  user_id: User;
  gutenberg_id: string;
  title: string;
  author: string;
  markdown_content: string;
  status: UserBookStatus;
  status_message: string | null;
  last_edited_at: number | null;
}

export const UserBooks = db.defineTable<UserBook>('user_books', {
  unique: [['user_id', 'gutenberg_id']],
  defaults: {
    title: 'An untitled edition',
    author: '',
    markdown_content: '',
    status: 'pending',
    status_message: null,
    last_edited_at: null,
  },
});
