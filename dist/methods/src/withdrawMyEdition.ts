import { auth } from '@mindstudio-ai/agent';
import { UserBooks } from './tables/userBooks';

// Remove one of the reader's editions from their library. The shared
// cached_books row is never touched: other readers may still have
// the same book filed, and the next reader to import it shouldn't
// have to re-pay the fetch cost.
export async function withdrawMyEdition(input: { id: string }): Promise<{ deleted: boolean }> {
  const userId = auth.userId;
  if (!userId) {
    throw new Error('You must be signed in to withdraw an edition.');
  }

  const row = await UserBooks.get(input.id);
  if (!row || row.user_id !== userId) {
    throw new Error('That edition was not found in your library.');
  }

  const result = await UserBooks.remove(input.id);
  return { deleted: result.deleted };
}
