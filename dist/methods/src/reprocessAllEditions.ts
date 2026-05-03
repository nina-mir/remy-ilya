import { auth } from '@mindstudio-ai/agent';
import { CachedBooks } from './tables/cachedBooks';
import { UserBooks } from './tables/userBooks';
import { processGutenbergText } from './common/processGutenbergText';

// Re-run the deterministic processing pipeline against every cached book
// and update each reader's `markdown_content` accordingly.
//
// IMPORTANT: this overwrites every reader's working copy. Annotations and
// edits are *replaced* with the freshly-reprocessed text. We accept that
// because the only readers in dev right now have not annotated anything.
//
// In production, we would only ever overwrite copies that have not been
// edited (lastEditedAt === null). The behaviour is opt-in via the
// `force` flag, kept off by default.
//
// Returns a per-book summary so the caller can verify what changed.
export async function reprocessAllEditions(input: { force?: boolean }) {
  // Maintenance op — restricted to the system role. In dev, runMethod
  // calls without auth bypass this check (auth.userId is null) so the
  // tool can be invoked freely from the local sandbox.
  if (auth.userId !== null) {
    auth.requireRole('system');
  }

  const force = !!input?.force;
  const cached = await CachedBooks.toArray();

  const results: Array<{
    gutenbergId: string;
    title: string;
    oldLength: number;
    newLength: number;
    rawLength: number;
    affectedReaders: number;
    skippedReaders: number;
  }> = [];

  for (const book of cached) {
    const reprocessed = processGutenbergText(book.raw_text);

    // Update the cache row first.
    await CachedBooks.update(book.id, {
      cleaned_markdown: reprocessed,
    });

    // Then walk every reader's copy of this book.
    const $ = { gutenbergId: book.gutenberg_id }; // bindings: lifts closure var so filter compiles to SQL
    const userCopies = await UserBooks.filter(
      (b, $) => b.gutenberg_id === $.gutenbergId,
      $,
    );

    let affected = 0;
    let skipped = 0;
    const updates = [];
    for (const copy of userCopies) {
      // Only overwrite untouched copies unless `force` is set.
      if (copy.last_edited_at !== null && !force) {
        skipped++;
        continue;
      }
      affected++;
      updates.push(UserBooks.update(copy.id, { markdown_content: reprocessed }));
    }
    if (updates.length > 0) {
      // Batch the updates for this book.
      const { db } = await import('@mindstudio-ai/agent');
      await db.batch(...updates);
    }

    results.push({
      gutenbergId: book.gutenberg_id,
      title: book.title,
      oldLength: book.cleaned_markdown.length,
      newLength: reprocessed.length,
      rawLength: book.raw_text.length,
      affectedReaders: affected,
      skippedReaders: skipped,
    });
  }

  return { books: results };
}
