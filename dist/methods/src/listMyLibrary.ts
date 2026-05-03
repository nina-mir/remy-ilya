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

  // We deliberately do NOT use `UserBooks.filter(b => b.user_id === $.userId)`
  // here, even though that's the natural query. The platform SDK has a
  // cold-start race in which the User-typed column prefix registry isn't
  // populated by the time the filter compiles to SQL — when that happens,
  // `$.userId` goes into the WHERE clause without the `@@user@@` prefix
  // that all the rows have, and the query returns 0 rows for a reader
  // whose books exist. We've seen this in production: the user_books
  // table shows 3 rows for a reader, but listMyLibrary returns 0 or 1.
  //
  // Read-side prefix stripping IS reliable. So we read all user_books rows
  // and JS-filter by user_id. Plain UUID equality holds. For an app of
  // this size (small per-user libraries, modest user count) the read cost
  // is negligible compared to the correctness cost of the race.
  const allRows = await UserBooks.toArray();
  const rows = allRows.filter(b => b.user_id === userId);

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
