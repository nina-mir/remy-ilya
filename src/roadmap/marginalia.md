---
name: Marginalia
description: Attach a note to any marked passage and read it in the margin — a personal scholarly apparatus built directly into the typeset page.
effort: large
status: planned
---

The margin is where the reader lives. Since the first annotated manuscripts, the space beside the text has been the site of argument, confusion, delight, and private conversation with an author dead a thousand years. Marginalia turns Ilya from a reading tool into a reading practice.

## What it looks like

When the reader taps a highlight (established in Wax-Pencil Highlights), a secondary action appears alongside `REMOVE MARK`: `ADD A NOTE`. Tapping it opens a small writing space — not a modal, not a full page. On desktop, the note editor appears in the right margin beside the passage, occupying the space outside the reading measure. On mobile, it rises from the bottom of the viewport as a panel with a single ruled-line input at the top.

The note is written in plain prose, no formatting needed. IM Fell English, 15px, italic, Umber Soft. The reader writes their thought and confirms with `SET THIS NOTE` (primary button, ruled). The panel closes.

In the margin (desktop), or below the highlighted passage (mobile), the note appears as a small italic paragraph in Umber Soft, connected to its passage by a fine Hairline rule drawn from the right edge of the passage to the margin note. A marginal number (¹, ², ³...) anchors the connection, in Ochre, set in Cormorant at the foot of the relevant line.

A separate `MARGINALIA` view is accessible from the editor's top strip: a vertical list of every note in the edition, each one showing the passage (truncated, in italic Umber Faint) and the note below it, separated by a hairline rule. Ordered by document position. This is the reader's complete annotation record for that book.

## Key details

- A note is always attached to a highlight. There are no floating notes without a passage anchor.
- Notes are plain text, no markdown or formatting. What the reader types is what appears.
- The marginal numbers are computed dynamically from the ordered position of notes in the document. They renumber if notes are added or removed.
- On mobile, the margin notes do not appear inline (there is no room). Instead, the highlighted passage shows a small superscript Ochre numeral. Tapping it opens the note in a bottom panel.
- Notes can be edited or deleted from the `MARGINALIA` view or by tapping the note in the margin directly.
- Marginalia (notes + their parent highlights) are included in the export to PDF and ePub.

~~~
Extend the `highlights` table with: `note_text` (text, nullable), `note_updated_at` (number, nullable). New methods: `setHighlightNote({ highlightId, noteText })`, `deleteHighlightNote({ highlightId })`. The `listHighlights` method already returns all highlights — include `note_text` in the response. On the frontend, derive the marginalia list from highlights where `note_text` is not null, sorted by `start_offset`.
~~~
