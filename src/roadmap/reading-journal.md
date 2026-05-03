---
name: The Reading Journal
description: A private writing space attached to each edition — not notes in the margin but pages beside the book, for the thoughts too long to fit there.
effort: medium
status: planned
---

Marginalia is for the thought you have mid-sentence. The journal is for the thought you have after you've closed the book for the night. It is the companion notebook, the diary of a reading — and it lives in Ilya, attached permanently to the edition it belongs to.

## What it looks like

A `JOURNAL` label in the editor's top strip, beside `CONTENTS`. Tapping it opens the journal for this edition — a full reading pane in its own right, styled identically to the editor but without the book text. The reader types here as they would in any writing space: IM Fell English at 19px, justified, same reading measure, same rules. But the content is their own.

At the top of the journal, a quiet header: the edition title in italic Cormorant at 24px, followed by `— a reader's notes` in Umber Soft italic. Then the journal entries, separated by a fleuron `❦` centered on its own line. Each entry begins with a dateline in Smallcaps Label: `THE TUESDAY, NOVEMBER 12`.

New entries are added with a `NEW ENTRY` primary button at the bottom of the journal, which inserts the dateline and places the cursor ready to write.

From the library, a journal entry count appears in the edition's caption line when entries exist: `3 journal entries`.

## Key details

- The journal is a separate document from the book text. It is a list of entries, each with a date and body text in markdown.
- Entries are append-friendly: each `NEW ENTRY` inserts at the bottom with today's date. Existing entries can be edited in place.
- On desktop, when the journal is open, it occupies the right half of the viewport and the book text occupies the left — a two-column reading desk. On mobile, journal and book are separate views, toggled from the top strip.
- The journal has its own auto-save behavior identical to the editor's: debounced at 2 seconds, IN SETTING / FILED kicker in the top strip.
- Journal entries are private, like everything else in Ilya.
- When an edition is withdrawn, its journal is withdrawn with it.

~~~
New table: `reading_journals` — user_book_id (unique foreign key, one journal per user/book pair), content (text, markdown), last_edited_at (number). Methods: `getMyJournal({ userBookId })`, `setMyJournal({ userBookId, content })`. The journal content follows the same markdown format as the book editor; reuse the Tiptap setup with a simplified extension set (no drop cap, no H2 chapter detection).
~~~
