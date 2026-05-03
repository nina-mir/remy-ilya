import { auth, db, mindstudio } from '@mindstudio-ai/agent';
import { CachedBooks } from './tables/cachedBooks';
import { UserBooks, type UserBookStatus } from './tables/userBooks';
import { resolveGutenbergId } from './common/gutenbergId';
import { fetchGutendexBook, formatAuthors, pickPlainTextUrl } from './common/gutendex';
import { processGutenbergText } from './common/processGutenbergText';

// Begin filing a Project Gutenberg book into the reader's library.
//
// This method returns IMMEDIATELY after creating a placeholder
// user_books row. The actual fetch + process pipeline runs as a
// fire-and-forget chain, updating the row's `status` and
// `status_message` as it progresses. The frontend polls `getMyEdition`
// or `listMyLibrary` until status flips to 'ready' or 'failed'.
//
// Cache hits are fast: if cached_books already has this gutenberg_id,
// the user_books row is created directly in 'ready' status with the
// cached markdown content, and no fetch/process runs at all.
export async function fileEdition(input: {
  source: string;  // URL, raw ID, or a previously-resolved ID from a search result
}): Promise<{ id: string; gutenbergId: string; status: UserBookStatus }> {
  const userId = auth.userId;
  if (!userId) {
    throw new Error('You must be signed in to file an edition.');
  }

  const gutenbergId = resolveGutenbergId(input.source);
  if (!gutenbergId) {
    throw new Error(
      'That address does not lead to a known edition. Project Gutenberg works typically begin with gutenberg.org/ebooks/.',
    );
  }

  // Look for an existing user_books row for this reader+book.
  // bindings: lifts closure vars so filter compiles to SQL
  const $ownership = { userId, gutenbergId };
  const [cached, existing] = await db.batch(
    CachedBooks.findOne((c, $) => c.gutenberg_id === $.gutenbergId, { gutenbergId }),
    UserBooks.findOne(
      (b, $) => b.user_id === $.userId && b.gutenberg_id === $.gutenbergId,
      $ownership,
    ),
  );

  // Already filed and ready — just open it.
  if (existing && existing.status === 'ready') {
    return { id: existing.id, gutenbergId, status: existing.status };
  }

  // Cache hit and no existing row: file directly as ready.
  if (cached && !existing) {
    try {
      const created = await UserBooks.push({
        user_id: userId as typeof userId,
        gutenberg_id: gutenbergId,
        title: cached.title,
        author: cached.author,
        markdown_content: cached.cleaned_markdown,
        status: 'ready',
        status_message: null,
        last_edited_at: null,
      });
      return { id: created.id, gutenbergId, status: 'ready' };
    } catch (err) {
      // Defensive: a UNIQUE constraint here means the row already
      // exists — either from a concurrent call or from a previous
      // attempt the original findOne missed. Treat as "already
      // filed" and return the existing row's id.
      const racedRow = await locateExistingRow(userId, gutenbergId, err);
      if (racedRow) {
        return { id: racedRow.id, gutenbergId, status: racedRow.status as UserBookStatus };
      }
      throw err;
    }
  }

  // Cache hit, but existing row is stuck in a non-ready state: refresh it.
  if (cached && existing) {
    const updated = await UserBooks.update(existing.id, {
      title: cached.title,
      author: cached.author,
      markdown_content: cached.cleaned_markdown,
      status: 'ready',
      status_message: null,
    });
    return { id: updated.id, gutenbergId, status: 'ready' };
  }

  // Cache miss. Either create a new pending row or restart an
  // existing failed/pending row.
  let placeholder = existing;
  if (placeholder) {
    placeholder = await UserBooks.update(placeholder.id, {
      status: 'pending',
      status_message: 'Filing has begun.',
      markdown_content: '',
    });
  } else {
    try {
      placeholder = await UserBooks.push({
        user_id: userId as typeof userId,
        gutenberg_id: gutenbergId,
        title: 'Fetching the edition…',
        author: '',
        markdown_content: '',
        status: 'pending',
        status_message: 'Filing has begun.',
        last_edited_at: null,
      });
    } catch (err) {
      // Same defence as the cache-hit branch: a unique-constraint
      // race means the row already exists. Re-read and use it.
      const racedRow = await locateExistingRow(userId, gutenbergId, err);
      if (racedRow) {
        return { id: racedRow.id, gutenbergId, status: racedRow.status as UserBookStatus };
      }
      throw err;
    }
  }

  // Fire-and-forget the heavy pipeline. The execution environment
  // persists the un-awaited promise; auth/db/SDK still work in the
  // background continuation.
  runImportPipeline(placeholder.id, gutenbergId).catch(err => {
    console.error('runImportPipeline crashed', err);
  });

  return { id: placeholder.id, gutenbergId, status: 'pending' };
}

// Background pipeline: metadata → text fetch → process → cache → ready.
// Updates the user_books row through each phase so the frontend's
// polling can show progress text.
async function runImportPipeline(userBookId: string, gutenbergId: string): Promise<void> {
  try {
    // Phase 1: metadata
    await UserBooks.update(userBookId, {
      status: 'fetching_metadata',
      status_message: 'consulting the catalogue…',
    });

    const meta = await fetchGutendexBook(gutenbergId);
    const title = meta.title?.trim() || 'An untitled edition';
    const author = formatAuthors(meta.authors);
    const language = (meta.languages?.[0] ?? '').toLowerCase() || 'en';

    // Stamp early metadata onto the user_books row so the library shows
    // real names while text is still fetching.
    await UserBooks.update(userBookId, {
      title,
      author,
      status: 'fetching_text',
      status_message: 'fetching the edition…',
    });

    // Phase 2: pick a plain-text URL and fetch the body
    const textUrl = pickPlainTextUrl(meta.formats);
    if (!textUrl) {
      throw new Error('This edition does not provide a plain-text version.');
    }

    const extracted = await mindstudio.extractText({ url: textUrl });
    const rawText = Array.isArray(extracted.text) ? extracted.text.join('\n') : extracted.text;
    if (!rawText || typeof rawText !== 'string' || rawText.length < 200) {
      throw new Error('The edition came back empty. The press may have stopped.');
    }

    // Phase 3: process raw text into clean markdown
    await UserBooks.update(userBookId, {
      status: 'processing',
      status_message: 'setting type…',
    });

    const cleanedMarkdown = processGutenbergText(rawText);

    // Phase 4: cache shared, then mark the user_books row ready.
    // upsert handles the race where two readers file the same book at once.
    await CachedBooks.upsert('gutenberg_id', {
      gutenberg_id: gutenbergId,
      title,
      author,
      language,
      raw_text: rawText,
      cleaned_markdown: cleanedMarkdown,
      fetched_at: Date.now(),
      source_url: textUrl,
    });

    await UserBooks.update(userBookId, {
      title,
      author,
      markdown_content: cleanedMarkdown,
      status: 'ready',
      status_message: null,
    });
  } catch (err) {
    console.error('Import pipeline failed for', { userBookId, gutenbergId }, err);
    const message = err instanceof Error
      ? err.message
      : 'The press has stopped. The editors have been notified.';
    await UserBooks.update(userBookId, {
      status: 'failed',
      status_message: message,
    }).catch(updateErr => {
      console.error('Failed to mark user_book as failed', updateErr);
    });
  }
}

// Locate an existing user_books row for (userId, gutenbergId) after a
// failed push. Used by the catch blocks above to recover from UNIQUE
// constraint races without surfacing the error to the user.
//
// We try TWO lookup strategies in order:
//   1. The natural User-column filter (user_id === $.userId).
//   2. A broader filter on gutenberg_id only, then JS-side match on
//      user_id. This works around a known SDK race where, on a cold
//      execution, the User-column prefix isn't applied to the bound
//      $.userId value during SQL compilation, causing strategy (1)
//      to return null even when the row exists. Read-side prefix
//      stripping is reliable, so the JS comparison succeeds.
//
// Returns null only if the row genuinely doesn't exist — in which
// case the caller should re-throw the original error.
async function locateExistingRow(
  userId: string,
  gutenbergId: string,
  err: unknown,
) {
  const e = err as { code?: string; message?: string };
  const isUnique =
    e?.code === 'unique_constraint_violated' ||
    /UNIQUE constraint failed/.test(e?.message ?? '');
  if (!isUnique) return null;

  // Strategy 1: natural User-column filter.
  const direct = await UserBooks.findOne(
    (b, $) => b.user_id === ($.userId as typeof b.user_id) && b.gutenberg_id === $.gutenbergId,
    { userId, gutenbergId }, // bindings: lifts closure vars so filter compiles to SQL
  );
  if (direct) return direct;

  // Strategy 2: gutenberg_id only, JS-filter on user_id. Read-side
  // prefix stripping returns plain UUIDs, so the JS equality holds.
  const candidates = await UserBooks.filter(
    (b, $) => b.gutenberg_id === $.gutenbergId,
    { gutenbergId }, // bindings: lifts closure var so filter compiles to SQL
  );
  return candidates.find(b => b.user_id === userId) ?? null;
}
