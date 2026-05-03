---
name: Wax-Pencil Highlights
description: Select a passage in Read Mode and it stays marked — a warm ochre underline that persists across every session, like a wax pencil drawn through a physical book.
effort: medium
status: planned
---

The moment a reader marks a passage, the book becomes theirs in a way it wasn't before. Highlights are the first layer of that ownership — simple, persistent, beautiful, and (crucially) separate from the underlying text so the words themselves are never modified.

## What it looks like

In Read Mode, when the reader selects a passage, a small action label appears: `MARK THIS PASSAGE` in Smallcaps Label, above the selection. Tapping it saves the highlight. The selection resolves to an ochre underline — not a background fill, an underline, the way a careful reader draws a wax pencil along the bottom of a line. It renders as `text-decoration: underline; text-decoration-color: var(--ochre); text-decoration-thickness: 1.5px;`. Multiple overlapping highlights stack gracefully.

In the library, each entry gains a quiet addition to its caption line: `3 passages marked` in Umber Faint italic, when highlights exist.

Tapping a highlight in Read Mode shows a small strip below the passage: the highlight date (`marked — 12 NOV`) and a `REMOVE MARK` secondary action in Umber, hover Brick.

## Key details

- Highlights are stored as a separate `highlights` table, keyed by `user_book_id` + character offsets (start + end position in the markdown string). They are never embedded in the markdown itself.
- Character offsets are computed from the Tiptap document position at the time of selection. On re-render, highlights are rehydrated from the `highlights` table and applied as Tiptap decorations (not marks), so they survive text edits gracefully when possible.
- If a text edit removes or substantially alters the passage a highlight covers, the highlight is orphaned (stored but not rendered). Orphaned highlights do not appear in the text and are cleaned up silently on the next save.
- A reader can have any number of highlights per edition. No cap.
- Highlights are private to the reader. They do not affect the shared `cached_books` row.

~~~
New table: `highlights` — user_book_id (foreign key), start_offset (integer), end_offset (integer), created_at (number). New methods: `addHighlight({ userBookId, startOffset, endOffset })`, `removeHighlight({ highlightId })`, `listHighlights({ userBookId })` (returns all for the book, called on editor load). Apply highlights client-side as Tiptap DecorationSet entries using the `decorations` plugin.
~~~
