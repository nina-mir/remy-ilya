---
name: The Workshop
description: Email auth, smart import from Project Gutenberg, beautifully typeset markdown, a WYSIWYG editor, and an editorial library. The complete personal classics workshop in one build.
effort: large
status: in-progress
---

A reader signs up, finds any of the 70,000 works on Project Gutenberg, and files it. Ilya fetches the raw text, strips the boilerplate, reflows the hard-wrapped lines, detects chapter headings, normalizes the typography, and saves a clean markdown edition to their private library. From there they open it in a WYSIWYG editor — same voice, same typefaces, same ruled-line aesthetic — and mark it up however they like. The edition auto-saves. The library remembers it. That is the entire promise, and the entire MVP delivers it.

## What it covers

**Auth**
- Email-code authentication. Six-character codes, editorial voice throughout. Masthead settle animation on first session.

**The Library**
- Full editorial masthead: triple rule, wordmark, double rule, dateline. Newspaper-listing entries for each filed edition showing title, author, kicker, and relative time. Empty state with invitation to file.

**Smart Import**
- Single input that accepts a Project Gutenberg URL (any of six formats), a raw Gutenberg ID, or a free-text search query. URL and ID detection client-side as the reader types. Search queries hit Gutendex (debounced 300ms), results rendered as a card-catalog list.

**The Pipeline**
- Async background fetch respecting Gutenberg's robot policy (SDK extractText, not direct gutenberg.org calls). Two-tier cache: one shared `cached_books` row per Gutenberg ID across all readers, one `user_books` row per reader per book. Progressive status: pending → fetching_metadata → fetching_text → processing → ready.

**Text Cleanup**
- Pure-JS, deterministic. Strips Gutenberg header/footer, reflows hard-wrapped paragraphs, detects chapter headings and converts to H2, normalizes curly quotes/em-dashes/ellipses. Handles the dominant case (novels) well.

**The Editor**
- Tiptap WYSIWYG with `@tiptap/markdown` persistence. Full editorial typography: Cormorant drop caps at chapter openings, IM Fell body at 19px/1.7 line-height, justified with auto-hyphenation. Floating selection toolbar. Auto-save with IN SETTING / FILED kicker. Withdraw confirmation broadside.

## Key details

- The `cached_books` table is shared across all readers — every book fetched once, ever.
- Import status updates are polled every 1.5s from the editor and every 3s from the library list.
- The dirty flag prevents auto-save from firing on initial `setContent`.
- The text cleanup pipeline lives in a single shared helper, ready for future reprocessing tools.
- The visual system is fully established: no rounded corners, no shadows, no gradients. Ink and paper.

~~~
Three test scenarios: empty-shelf, stocked-library (five books with real opening chapter content), mid-import (one ready, one in processing status).

Deploy target: hackathon demo + production-ready foundation.
~~~
