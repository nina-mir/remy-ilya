---
name: Ilya
description: A personal classics workshop. File public domain editions, mark them up at your leisure, and keep your reading copies on a shelf that only you can see.
---

# Ilya

Ilya is a personal classics workshop. A reader signs up, finds a book on Project Gutenberg, brings it into Ilya, and Ilya turns the raw plain-text file into a clean, beautifully typeset reading copy. The reader can then mark up that copy at their leisure: cut a paragraph, add their own headings, fix typography, drop in hyperlinks. Their personal copy lives on their shelf, accessible only to them, ready to be reopened anytime.

~~~
This is a multi-user app with email-code authentication. There is one role, "reader", which is the default for all users. Roles aren't strictly necessary in v1 (everyone can do the same things) but the column is configured so additional roles can be added later (admin, librarian, etc.) without auth-table migrations.

Single web interface for v1. The architecture is built so additional interfaces (a public reading API, scheduled cleanup jobs) can be layered on later.
~~~

## The Reader
Anyone with a verified email is a Reader. There are no other roles. Sign-in is one-step: enter an email, receive a six-digit code, type it back. The platform handles the verification; the app handles the welcome.

~~~
Uses the platform's built-in email-code auth. Manifest declares one role (`reader`) and an auth-mapped `users` table.
~~~

When a brand-new reader completes their first verification, [three welcome editions are filed automatically]{Welcome books are Pride and Prejudice (Gutenberg ID 1342), The War of the Worlds (36), and Martin Eden (1056). Each is a separate `fileEdition` call from the frontend, fired sequentially after `signUpReader` returns. The reader lands on a library that's already filling in via the IN SETTING animation, then resolves into ready editions.}. The reader doesn't land on an empty shelf — they arrive into a library already starting to populate.

When a user verifies their email for the first time, the platform creates the row in `users` with `email` populated. Our `signUpReader` method (called from the post-verification hook on the frontend) fills in the rest: assigns the "reader" role, sets `displayName` to a derived default ("the reader at example.com" if nothing is provided), sets `joined_at` to now.

~~~
Welcome books — architectural note. Two distinct platform SDK behaviours have caused production bugs in this flow, both rooted in the same User-typed column prefix race. The first occurs on the WRITE side: in a cold execution, the User-column prefix registry can be unpopulated when the first write hits, so the row goes in without the `@@user@@` prefix. The second occurs on the READ side, in two flavours:

  - **Filter-side prefix application is racy.** A query like `UserBooks.filter((b, $) => b.user_id === $.userId)` can compile to SQL with `$.userId` un-prefixed, returning zero rows even when the rows exist with the prefix. We've seen this in production: the `user_books` table shows three books for a reader, but `listMyLibrary` returns zero or one.
  - **Stale reads.** `Users.get(auth.userId)` can return `joined_at: null` on a cold execution even when the database has it set. This is what caused `signUpReader.isNewReader` to return `true` for a returning reader on their second sign-in.

Read-side prefix STRIPPING (when results are returned to JS) is reliable. So is primary-key lookup via `Table.get(id)` followed by JS-side ownership check. The unreliable surface is User-column-bound SQL filters.

The app's defence has three layers:

1. **`listMyLibrary` reads all rows and filters in JS.** Plain UUID equality on the stripped `user_id` field is reliable. The cost is small for an app of this size; the correctness gain is total.

2. **Library state, not flags, decides whether to file welcome books.** After verification, the frontend awaits `signUpReader`, refreshes the library, and only fires the welcome-book loop if the library is currently empty. A localStorage idempotency key (`ilya:welcome-attempted:v1:{userId}`) prevents the loop from re-firing for a reader who deliberately withdrew every welcome book and signed back in. The `isNewReader` flag from `signUpReader` is informational only.

3. **`fileEdition`'s catch path is bulletproof.** When the placeholder push fails with a UNIQUE constraint, `fileEdition` calls `locateExistingRow(userId, gutenbergId, err)` — a helper that first tries the natural User-column filter, then falls back to a `gutenberg_id`-only filter with a JS-side match on `user_id`. The fallback works around the same race because read-side prefix stripping is reliable.

Ownership-checked methods that operate on a single edition (`getMyEdition`, `setMyEdition`, `withdrawMyEdition`) use `UserBooks.get(id)` followed by a JS comparison `row.user_id !== userId` — primary-key lookup is unaffected by the race, and the JS comparison works because of read-side prefix stripping.
~~~
## The Library

The library is the reader's home. It shows every edition they have filed, ordered by most recently marked up. Each entry shows the [book title]{Cormorant Garamond, 28px, Umber Ink. Linked to the editor for that edition.}, the [author]{IM Fell English italic, 15px, Umber Soft. Set as "by {author}".}, a [kicker]{Smallcaps Label, 12px, Burnt Ochre by default. Reads "FILED · {DD MMM}" with the date filed in two-letter month abbreviation, day in numerals.}, and a [last-marked-up timestamp]{IM Fell English italic caption, 13px, Umber Faint. Reads "last marked up — {relative time}". If the edition has never been edited beyond the initial import, it reads "untouched since filing".}.

If the edition is still being processed (the import pipeline hasn't finished yet), the kicker reads `IN SETTING` in Brick, the byline shows the title and author from the metadata fetch (which completes early), and the caption shows progress text like "fetching the edition…" or "setting type…" updated as the pipeline progresses.

Each ready row also carries a [per-row WITHDRAW affordance]{Set in 10px Smallcaps Label, Umber Faint, pinned to the row's right edge. On desktop, hidden by default and revealed when the row is hovered (so a row at rest reads cleanly with just title + byline). On mobile, visible-but-dimmed at all times so the affordance is reachable without hover. Tapping opens the same withdraw broadside used in the editor; rows whose status is not `ready` (in-flight imports, failed editions) hide the affordance entirely.}, so a reader can remove a book from the library without having to open it first.

The masthead's [dateline]{The line beneath the wordmark that reads "THE TUESDAY, NOVEMBER 12, MMXXVI · The reader's private library, set in linen and umber." On desktop the date and the italic byline read as one line separated by a middot. Below 600px viewport width, the middot is hidden and the byline drops to its own line so neither half crowds against the viewport edge.} adapts to mobile by stacking onto two lines.

The empty library shows an [invitation]{Centred, generous whitespace. An ornament glyph (※) sits at the top in Umber Faint. Headline "An empty shelf." in italic Cormorant. Body in italic IM Fell: "File a public-domain edition to begin." Below this, a thin centred rule, then a three-line italic teaching block that names the smart input's three modes — "Search for any title or author / Paste a Project Gutenberg link / Or type a Gutenberg ebook number" — set in 16px italic IM Fell, Umber Soft. CTA button "FILE THE FIRST EDITION" linking to /file.} to file the first edition. The teaching block ensures a reader who reaches the empty state (typically after withdrawing every book) immediately knows what they can type into the filing screen.

~~~
Library data comes from `listMyLibrary`, which returns the current reader's user_books rows ordered by `last_edited_at DESC` (falling back to `created_at` for never-edited rows). No pagination for v1, the user's library is small.

For v1 there is no infinite scroll, no virtualization. If a reader has more than 50 editions, paginate at 50 per page with previous/next links in the editorial style. The list under 50 just renders straight.
~~~

## Filing an Edition

Filing is the verb for importing. The reader opens the import screen, types one thing into a single input, and Ilya does the rest. The input accepts:

- A [Project Gutenberg URL]{Any of these formats should resolve to a valid book ID: `https://www.gutenberg.org/ebooks/{id}`, `https://gutenberg.org/ebooks/{id}`, `https://www.gutenberg.org/files/{id}/...`, `https://www.gutenberg.org/cache/epub/{id}/...`, the .txt.utf-8 direct URL, the gutenberg.pglaf.org mirror URLs. Strip protocol, hosts, and trailing path; extract the leading numeric segment.}.
- A [raw Gutenberg ID]{Pure positive integer, e.g. `61172`. Up to 7 digits.}.
- A [free-text search query]{Anything that doesn't match URL or pure-integer patterns, e.g. `pride and prejudice`, `dostoevsky`, `leskov steel flea`. Triggers a search through Gutendex.}.

Detection happens client-side as the reader types. URLs and pure numbers reveal a single `FILE THIS EDITION` action. Search queries reveal a card-catalog list of results below the input.

~~~
Detection logic, in order:

1. If the trimmed input contains the substring `gutenberg.org` or `pglaf.org` and a numeric path segment, treat as URL. Extract first numeric segment of length 1-7 from the path. If found, that's the book ID.
2. Else if the trimmed input is exactly digits (1-7 of them), treat as raw ID.
3. Else, treat as search query.

Search results are fetched live from `searchBooks` as the user types (debounced 300ms). Results render as a list of typographic cards (title, author italic byline, language smallcaps, hairline rule between). Tapping a result begins import.
~~~

## The Gutenberg Pipeline

This is the technical core of the app. It must work flawlessly and respect Project Gutenberg's policies absolutely.

Project Gutenberg's main website [explicitly forbids automated access]{From their robot policy: "The Project Gutenberg website is intended for human users only. Any perceived use of automated tools to access the Project Gutenberg website will result in a temporary or permanent block of your IP address." Direct server-side fetches from gutenberg.org will be blocked.}. Their sanctioned path for programmatic use has two pieces: Gutendex for catalog metadata, and the SDK's `extractText` action for fetching book text (which routes through MindStudio's managed infrastructure, bypassing IP-based blocking). Both are used together to import a book.

### Caching

We fetch each book exactly once, ever, across all readers. The cached copy is stored as the canonical raw text and is never re-fetched, never modified. Each reader's personal edition is a separate row that starts as a clean processed copy and accumulates their edits independently.

~~~
Two tables involved:

- `cached_books`: shared, immutable. Keyed by `gutenberg_id` (unique constraint). Stores raw text, the cleaned markdown produced by the processing pipeline, and metadata (title, author, language). One row per book ID, populated on first-ever import.
- `user_books`: per-reader. Keyed by `user_id` + `gutenberg_id` (unique compound constraint). Stores the reader's working markdown content, edit timestamps, and import-progress status.

When a reader files an edition: check `cached_books` first. If a row exists, copy its `cleaned_markdown` into a new `user_books` row and mark the user_books row as 'ready'. If no cached row exists, kick off the full pipeline (metadata, fetch, cache, process), then create the user_books row.
~~~

### The pipeline

When a reader files a book ID:

1. Look up the book ID in `cached_books`. If present, skip to step 5.
2. Fetch metadata from [Gutendex]{`https://gutendex.com/books/{id}`. Returns `{ id, title, authors: [{ name, ... }], languages: [...], formats: { "text/plain; charset=utf-8": "https://...", ... } }`. The `formats` object contains URLs for all available file formats. The plain-text format URL is what we want.}: title, author, language, and the URL of the plain-text file.
3. Fetch the [plain text]{Use the SDK's `mindstudio.extractText({ url })` action. It routes through managed infrastructure, returning the raw text content as a string. Limit to ~5MB to avoid runaway downloads. If extractText fails, retry once with a different format URL from Gutendex's formats object (e.g. fall back to `text/plain; charset=us-ascii` if utf-8 fails).} from that URL.
4. Save raw text and metadata to `cached_books` (upsert by gutenberg_id).
5. Run [text processing]{Pure JavaScript, deterministic. Detailed in next section.} to convert raw text → cleaned markdown.
6. Store the cleaned markdown in `cached_books.cleaned_markdown` (so we don't reprocess on next import).
7. Create or update the `user_books` row with the cleaned markdown as the starting `markdown_content`, set status to 'ready'.

The whole thing happens asynchronously. The reader sees an `IN SETTING` entry in the library appear immediately, with progress text updating as the pipeline advances.

~~~
Async treatment, important for UX: `fileEdition` returns immediately after creating the user_books row in 'pending' status with the gutenberg_id (and any title/author it can fast-resolve from the URL or a quick metadata-only Gutendex call). The actual fetch + process work runs as a fire-and-forget chain (`.then().catch()` on the unawaited promise), updating the row through statuses: 'pending' → 'fetching_metadata' → 'fetching_text' → 'processing' → 'ready' (or 'failed' with an error message).

The frontend polls `getMyEdition` for the in-progress row at 1-2s intervals (or refetches the library on focus) and shows the appropriate caption text per status. When status flips to 'ready', the editor opens automatically (if the reader is still on the library/import screen for that book).

This pattern is documented in the methods reference under "Fire-and-Forget Background Tasks".
~~~

### Text processing
The raw Project Gutenberg text file has [predictable structural artifacts]{The format of these files has been stable for two decades. Hard line breaks at ~70 chars, double newlines as paragraph breaks, all-caps chapter labels like "CHAPTER I" or "I." or "PART ONE.", smart-quote-free ASCII typography, a long header before the actual book text and a long footer after.} but also a great deal of noise that, if rendered as-is, makes the reading copy feel like a data file rather than a book. The processing pipeline is deterministic and pure JavaScript (no AI for v1) and applies a sequence of cleanups in a strict order, since each step depends on the previous.

Steps, in order:

1. [Strip the header and footer]{Find the lines `*** START OF THE PROJECT GUTENBERG EBOOK ...` and `*** END OF THE PROJECT GUTENBERG EBOOK ...`. The text between these markers is the actual book. The markers have been used consistently since ~2005. If neither marker is found, fall back to using the full text and log a warning. Also strip leading transcriber/producer notes (`Produced by ...`, `E-text prepared by ...`) — these blocks are editorial chrome from the volunteer transcribers and are not part of the work.}.

2. [Strip illustration markers]{Project Gutenberg transcribers record figures and plates in the body as `[Illustration: ...]`. Ilya is a text-only experience; these go entirely. Some 19th-century editions also nest brackets inside the marker (publisher copyright lines, captions), so the strip walks character-by-character counting brackets, removing the whole balanced group. Two preservation rules: (a) if a chapter title was transcribed inside an illustration (`[Illustration: Chapter I.]` is a real pattern from the 1894 Pride and Prejudice plate edition), the chapter title line is extracted before the rest is discarded, so the heading isn't silently lost. (b) If the illustration's content reads like a dedication (begins with `To `, `For `, `Dedicated`, `In Memoriam` / `In Memory`, OR ends with a short italicised name on its own line), the inscription is extracted and emitted as a markdown blockquote (`> ...`) which the editor styles as a centred italic dedication block. This restores Hugh Thomson's dedication on Pride and Prejudice and any other book using the same convention. Title-page dedications survive the title-page-drop step (step 8) because the drop preserves blockquotes alongside headings.}.

3. [Tame Project Gutenberg's underscore italics]{Project Gutenberg uses `_underscores_` to mark italics in plain text. Two failure modes recur in the corpus: a word or short phrase wrapped tightly (the normal case), and an entire preface or introduction wrapped in one pair of underscores spanning multiple paragraphs (which renders as pages of italic on a screen). The rule: if the matched span is ≤ 240 characters and contained within a single paragraph, convert to real markdown italic; otherwise strip the underscores and let the prose read roman. A second rescue runs per-paragraph after this: any paragraph with three or more italic runs whose combined italic span exceeds 200 characters or 30% of the paragraph is forced to roman, since this almost always indicates the alternating-emphasis style of 19th-century critical writing that doesn't translate to screens.}.

4. [Detect and split mixed short-line blocks]{Many Gutenberg paragraphs have no internal blank lines because the layout was visual on the printed page (title pages, dedications, address blocks, inline TOCs). When a multi-line block is encountered, walk its lines and split into segments at any line that looks like a heading. Lines starting with `Contents` or `CONTENTS` open a TOC run — subsequent chapter-shaped lines become TOC entries until the run ends. Inside a TOC run, lines like `Book the Second--the Golden Thread` are recognised as section dividers within the TOC and emitted as nested entries; the run continues capturing chapters underneath rather than ending prematurely. The run also disambiguates "this is still TOC" from "this is the actual first chapter": when a chapter label that's already appeared in the current TOC repeats (e.g. `CHAPTER I.` after the TOC has already listed `CHAPTER I.` once per book section), the repeat is interpreted as the start of the actual book — the TOC flushes and the line is treated as a real chapter heading. The TOC is rendered as a `## Contents` heading followed by a plain-text list (each entry on its own line, no inline link wrappers). Lines matching the front-matter or chapter-heading patterns become `## ` headings. Everything else in the segment is reflowed as a prose paragraph.}.

5. [Detect chapter and front-matter headings]{Promotion to `## ` markdown headings happens for: any paragraph matching `/^(CHAPTER|PART|BOOK|VOLUME|SECTION|CANTO|LETTER)\s+(roman|arabic|word-form)(\.|:)?(\s+title)?$/i` with the trailing title allowed to extend up to ~250 characters (Verne, Trollope, and other 19th-century serial novelists routinely write chapter titles longer than 100 characters); decorated ordinal book dividers like `Book the First — Recalled to Life` (matching `/^(Book|Volume|Part) the (First|Second|...)(\s*[-—:]+\s*title)?$/i`); bare Roman numerals or Arabic numerals on their own line; any short ALL-CAPS line without terminal punctuation; and any of the named front-matter sections — PREFACE, INTRODUCTION, DEDICATION, FOREWORD, PROLOGUE, EPILOGUE, AUTHOR'S NOTE, EDITOR'S NOTE, TRANSLATOR'S NOTE, PUBLISHER'S NOTE, NOTE, NOTES, AFTERWORD, APPENDIX, POSTSCRIPT. The front-matter regex does NOT permit hyphens after the keyword — earlier versions did and were promoting `note-book and pencil aside, ...` to a heading mid-paragraph. Orphaned chapter titles are rejoined: when a bare `CHAPTER I.` line is followed on the very next line by a short (≤80 chars), title-cased, terminal-punctuation-free line, that line is folded onto the heading. Source like `CHAPTER I.\nThe Period\nIt was the best of times...` becomes `## CHAPTER I. The Period` plus a prose paragraph beginning `It was the best of times...` rather than `## CHAPTER I.` followed by `The Period It was the best of times...` mashed together.}.

6. [Insert chapter break ornaments]{Between consecutive chapters, emit a markdown horizontal rule (`---`) on its own line. The editor renders these as a centered three-dot ornament — see the editor's chapter-break styling. The first chapter has no break before it. Footnote sections also get a horizontal rule above them.}.

7. [Frame footnote sections]{Two paths into framed Notes sections. The "bare marker" path: when the pipeline encounters a paragraph that's just `FOOTNOTE:` / `FOOTNOTES:` / `Notes`, emit a `---` rule and a `### Notes` subhead before it. The "inline marker" path, more common in practice: many Gutenberg editions run the entire `FOOTNOTES:` block as one paragraph with no internal blank lines (`...consideration.[1] FOOTNOTE: [1] TRANSLATOR'S NOTE...` or a chapter-end block of `FOOTNOTES: [2] note one [3] note two [4] note three`). The inline detector matches `FOOTNOTE:` or `FOOTNOTES:` (uppercase, followed by whitespace and a `[N]` marker — the all-caps + colon + bracketed numeral combination is the strong signal that avoids matching the word "footnote" in regular prose). When found, the prose before the marker is emitted as a regular body paragraph (so the body reference like `[1]` stays in place); the rest is split on `[N]` boundaries into individual footnote entries, then emitted as a framed Notes section: `---` rule, `### Notes` subhead, then each `[N] entry text` on its own paragraph. Body references like `[10]` are left untouched in the prose; linking them to the matching footnote is a future enhancement.}.

8. [Drop the redundant title page]{The very first paragraphs of a Gutenberg edition are typically the title-page block: book title, author, publisher imprint, year. The editor already shows the title and author in its own header, so re-rendering them as the first thing in the document is redundant. Drop any consecutive non-heading paragraphs at the very top of the output until the first heading OR a markdown blockquote appears. The blockquote stop-condition preserves dedications extracted from illustration plates by step 2 — they belong to the author and should sit at the top of the document, not be shorn off with the publisher imprint.}.

9. [Normalize typography]{Replace straight quotes with curly quotes contextually. Replace ` -- ` with em-dash. Replace `...` (3+) with `…` ellipses. Standalone `---` lines (markdown horizontal rules) are protected from the em-dash normalizer with a private-use sentinel and restored afterwards.}.

Output is markdown. Stored in `cached_books.cleaned_markdown` and copied to each reader's `user_books.markdown_content` on file.

~~~
For v1, accept that some content types (poetry collections, plays, books with extensive footnotes) may degrade. Optimize for novels, the dominant case. The roadmap includes AI-enhanced cleanup as a future improvement.

Implement the processing in a single shared helper at `dist/methods/src/common/processGutenbergText.ts`, exported as `processGutenbergText(rawText: string): string`. The helper also exports `slugify(headingText: string)` so the editor can compute matching anchor ids client-side without re-importing the regex set. Both the import method and `reprocessAllEditions` call the main function.
~~~

### Slug-anchor navigation

Chapter headings emitted by the pipeline are plain markdown (`## CHAPTER I.`) — there is no inline ID syntax in the document. Instead, the editor walks the rendered headings on every transaction and assigns deterministic ids computed from heading text via the same `slugify` rule the pipeline uses for TOC links. A click on a `#`-prefixed link inside the editor is intercepted and smooth-scrolled to the matching id. This keeps the markdown portable — if a reader ever exports their edition, the document reads cleanly in any markdown renderer — while the in-editor experience treats imported tables of contents as functional navigation.

~~~
The slug rule (in both `processGutenbergText.ts` and `dist/interfaces/web/src/util/slug.ts`): strip italic/bold markers, strip smart quotes, lowercase, replace non-alphanumeric runs with `-`, trim leading/trailing dashes. Collisions are disambiguated client-side at render time with a numeric suffix (`-2`, `-3`, ...) walking the document in order. The two implementations must stay in sync; the comment in each file points at the other.
~~~

## Marking Up an Edition

Once an edition is filed, the reader opens it in [the editor]{Rich WYSIWYG built on Tiptap with the official `@tiptap/markdown` extension. Markdown is the persistence format. Edits round-trip cleanly between markdown ↔ ProseMirror document. The editor styles match the brand specs: Cormorant Garamond for chapter headings, IM Fell English at 19px / 1.7 line-height for body, drop caps at chapter openings.}. They can:

- Edit text directly. Click anywhere, type. Like a quiet, well-bound document.
- Apply [formatting]{Bold (Ctrl/Cmd+B), italic (Ctrl/Cmd+I), inline code (Ctrl/Cmd+E), strikethrough. Headings via slash menu or Ctrl/Cmd+Alt+1/2/3. Bulleted and numbered lists. Blockquotes. Hyperlinks via Ctrl/Cmd+K, the link UI is a single ruled input that takes a URL.} from a minimal floating toolbar that appears on selection.
- Cut a paragraph, a passage, a whole chapter. Standard select-and-delete.
- Add their own headings to break up long sections.
- Drop in hyperlinks to their notes elsewhere.

Edits [auto-save]{Debounced at 2 seconds of idle. After the first user-initiated change, every change resets the debounce timer. On save, call `setMyEdition` with the current markdown. Track a "dirty" flag so the initial setContent() from cached markdown does NOT trigger a save (Tiptap fires onUpdate when content is set programmatically).}. While there are pending edits, an `IN SETTING` kicker in Brick appears at the top right. When the save completes, it switches to `FILED — at 14:32` in Ochre.

~~~
The editor route is `/book/:id` where `:id` is the user_books row ID (not the gutenberg_id, since the same gutenberg_id could theoretically belong to multiple readers, though in practice each reader has at most one row per book). The method `getMyEdition({ id })` returns the user's row (with auth check for ownership) including markdown_content, title, author, last_edited_at, and status.
~~~

## Withdrawing an Edition

A reader can [withdraw]{Verb for delete. From the editor, the top strip's `WITHDRAW` link in Brick triggers a confirmation broadside: "Withdraw this edition from the library?" with KEEP IT (umber rules) and WITHDRAW (brick rules) actions. Confirming calls `withdrawMyEdition`, which deletes the user_books row only. The cached_books row is never touched, since other readers may still have a copy filed.} an edition from their library. This removes their personal copy and any markings they've made. The cached source text is unaffected, so they (or anyone else) can re-file the same book later without going through the fetch step again.

## Methods
The backend exposes these methods, all callable from the web frontend:

| Method | Purpose | Auth |
|---|---|---|
| `signUpReader` | Called after every email verification. Idempotent: fills in non-platform-managed fields on the user row (display name default, joined_at, role assignment) only on the first call for a given user. Also returns `isNewReader: true` on the call that flipped joined_at from null — but this flag is informational only; welcome-book filing is gated on actual library state, not this flag. See "The Reader" for the full architecture. | Authenticated |
| `searchBooks` | Free-text search via Gutendex. Input: query string. Returns up to 24 results with id, title, author, language. | Authenticated |
| `fileEdition` | Begin filing a book by gutenberg_id (or extracted from URL/raw input). Returns the user_books row ID immediately, kicks off async pipeline. | Authenticated |
| `listMyLibrary` | List the current reader's user_books rows, ordered by most recently marked up. | Authenticated |
| `getMyEdition` | Get one user_books row including markdown_content. Verifies ownership. | Authenticated |
| `setMyEdition` | Update markdown_content and bump last_edited_at. Verifies ownership. | Authenticated |
| `withdrawMyEdition` | Delete the user_books row. Verifies ownership. | Authenticated |
| `reprocessAllEditions` | Maintenance: re-runs `processGutenbergText` against every cached book and updates each reader's `markdown_content` accordingly. Used after pipeline improvements so existing shelves get the new treatment without re-filing. | System role only |

~~~
All user-facing methods (except signUpReader, which is called immediately after first verification) check `auth.userId` and throw if null. Ownership-checked methods (`getMyEdition`, `setMyEdition`, `withdrawMyEdition`) use `db.batch` to fetch the row and verify `row.user_id === auth.userId` before returning or mutating.

`reprocessAllEditions` is system-role-only in production. It is invoked from the dev sandbox without auth (the testUser path leaves `auth.userId` null, which bypasses the role check by design); in production it would be called from a manual maintenance trigger or a cron interface. By default it skips any user copy that has been edited (`last_edited_at !== null`); the `force` flag overrides this and overwrites annotated copies too.
~~~

## Tables

Three tables.

### users (auth-managed)

The reader's identity. Email is platform-managed (set via auth flow, read-only from code). The remaining fields are application-managed and only populated after the user completes initial verification.

~~~
Schema (defineTable):
- email: string (auth-managed, read-only from code)
- roles: string[] (auth-managed bidirectional, default ['reader'])
- displayName: string | null (free text, optional)
- joined_at: number | null (unix ms, set by signUpReader on first call)

System columns (id, created_at, updated_at, last_updated_by) are automatic.
~~~

### cached_books (shared)

The shared cache of fetched and processed Gutenberg books. One row per Gutenberg ID, ever. Immutable after creation.

~~~
Schema (defineTable):
- gutenberg_id: string (the book ID as a string, e.g. "61172")
- title: string
- author: string (joined names if multiple, e.g. "N. S. Leskov")
- language: string (ISO code, e.g. "en")
- raw_text: string (the unprocessed text fetched from Gutenberg)
- cleaned_markdown: string (the output of processGutenbergText)
- fetched_at: number (unix ms)
- source_url: string (the URL we fetched from, for traceability)

Unique constraint: [['gutenberg_id']]. This enables `cached_books.upsert('gutenberg_id', ...)` from the fileEdition flow.

raw_text and cleaned_markdown can be large (up to ~5MB combined for big novels). SQLite handles this fine, just don't filter or sort by these columns.
~~~

### user_books (per-reader)

The reader's personal copy of a book they've filed. Their edits live here. The user_id + gutenberg_id pair is unique per reader so they can't accidentally file the same book twice.

~~~
Schema (defineTable):
- user_id: User (branded, references users.id)
- gutenberg_id: string
- title: string (denormalized from cached_books for fast list rendering)
- author: string (denormalized from cached_books)
- markdown_content: string (the reader's working copy)
- status: 'pending' | 'fetching_metadata' | 'fetching_text' | 'processing' | 'ready' | 'failed'
- status_message: string | null (human-readable progress or error message; populated for in-progress and failed states)
- last_edited_at: number | null (unix ms; null if never edited beyond initial import)

Unique constraint: [['user_id', 'gutenberg_id']]. Prevents duplicate filing.

Defaults: { status: 'pending', markdown_content: '', last_edited_at: null }
~~~

## Scenarios

Three scenarios make the app testable and impressive on first open:

- [`empty-shelf`]{A brand new reader, no books filed. Tests the empty library state. Roles: ['reader'].}: a single user, empty library.
- [`stocked-library`]{A reader who has filed several public domain classics, all marked 'ready' with cleaned markdown content. Includes at least: Pride and Prejudice (Austen), Crime and Punishment (Dostoevsky), The Steel Flea (Leskov), Frankenstein (Shelley), Great Expectations (Dickens). Provide reasonable markdown content (real opening chapters, not lorem ipsum). Last-edited dates spread across the past month so the relative-time display has variety. Roles: ['reader'].}: a reader with several editions on the shelf, one or two of which have been edited recently.
- [`mid-import`]{A reader with one ready edition and one currently in 'processing' status. Tests the IN SETTING display in the library. Roles: ['reader'].}: a reader watching an import in progress.

~~~
For the `stocked-library` scenario, the cached_books rows must exist too (since user_books references the same gutenberg_id and a real app would have populated the cache). Seed both: cached_books gets the canonical entries, user_books gets the reader's personal copies pointing to those gutenberg_ids.

For markdown content in the seeded books, use real opening chapters (the first few thousand words of each public domain work), not lorem ipsum. This makes the editor demo immediately compelling. Source from Gutenberg directly when seeding the scenario.
~~~
