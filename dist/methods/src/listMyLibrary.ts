import { auth } from '@mindstudio-ai/agent';
import { UserBooks } from './tables/userBooks';

export interface LibraryEntry {
  id: string;
  gutenbergId: string;
  title: string;
  author: string;
  status: string;
  statusMessage: string | null;
  lastEditedAt: number | null;
  createdAt: number;
}

// Return the current reader's filed editions, ordered by most-recent
// activity (last_edited_at if present, otherwise the creation time).
//
// Markdown content is intentionally NOT returned — that can be tens of
// thousands of characters per row and the library list never displays
// it. Use `getMyEdition` to fetch one row's full content.
export async function listMyLibrary(): Promise<{ entries: LibraryEntry[] }> {
  const userId = auth.userId;
  if (!userId) {
    throw new Error('You must be signed in to view your library.');
  }

  // bindings: lifts closure var so filter compiles to SQL
  const rows = await UserBooks.filter((b, $) => b.user_id === $.userId, { userId });

  const entries: LibraryEntry[] = rows
    .map(r => ({
      id: r.id,
      gutenbergId: r.gutenberg_id,
      title: r.title,
      author: r.author,
      status: r.status,
      statusMessage: r.status_message,
      lastEditedAt: r.last_edited_at,
      createdAt: r.created_at,
    }))
    // Sort in JS — small per-user list, no DB sort needed.
    .sort((a, b) => {
      const aTime = a.lastEditedAt ?? a.createdAt;
      const bTime = b.lastEditedAt ?? b.createdAt;
      return bTime - aTime;
    });

  return { entries };
}
