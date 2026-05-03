import { auth } from '@mindstudio-ai/agent';
import { UserBooks } from './tables/userBooks';

// Return the full row for one of the reader's filed editions,
// including markdown content. Verifies ownership.
export async function getMyEdition(input: { id: string }): Promise<{
  id: string;
  gutenbergId: string;
  title: string;
  author: string;
  markdownContent: string;
  status: string;
  statusMessage: string | null;
  lastEditedAt: number | null;
  createdAt: number;
  updatedAt: number;
}> {
  const userId = auth.userId;
  if (!userId) {
    throw new Error('You must be signed in to open an edition.');
  }

  const row = await UserBooks.get(input.id);
  if (!row) {
    throw new Error('That edition was not found in your library.');
  }
  if (row.user_id !== userId) {
    // Don't disclose existence to other readers; same message as not-found.
    throw new Error('That edition was not found in your library.');
  }

  return {
    id: row.id,
    gutenbergId: row.gutenberg_id,
    title: row.title,
    author: row.author,
    markdownContent: row.markdown_content,
    status: row.status,
    statusMessage: row.status_message,
    lastEditedAt: row.last_edited_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
