import { auth } from '@mindstudio-ai/agent';
import { UserBooks } from './tables/userBooks';

// Save the reader's marked-up markdown content for one of their
// editions. Bumps last_edited_at to now.
//
// Verifies ownership; refuses to save into rows the reader doesn't own
// or rows that aren't yet 'ready' (the import pipeline owns the markdown
// during processing).
export async function setMyEdition(input: {
  id: string;
  markdownContent: string;
}): Promise<{ id: string; lastEditedAt: number }> {
  const userId = auth.userId;
  if (!userId) {
    throw new Error('You must be signed in to set your changes.');
  }

  if (typeof input.markdownContent !== 'string') {
    throw new Error('The edition could not be set: missing content.');
  }

  const row = await UserBooks.get(input.id);
  if (!row || row.user_id !== userId) {
    throw new Error('That edition was not found in your library.');
  }

  if (row.status !== 'ready') {
    throw new Error('This edition is still being prepared. Wait a moment, then try again.');
  }

  const now = Date.now();
  const updated = await UserBooks.update(input.id, {
    markdown_content: input.markdownContent,
    last_edited_at: now,
  });

  return { id: updated.id, lastEditedAt: updated.last_edited_at ?? now };
}
