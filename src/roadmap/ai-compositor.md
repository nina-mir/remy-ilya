---
name: The AI Compositor
description: For editions the deterministic pipeline couldn't handle cleanly — poetry, plays, footnote-heavy scholarship — a one-tap AI pass that resets the type.
effort: medium
status: planned
---

The pure-JavaScript text pipeline handles novels beautifully. But Gutenberg contains more than novels. Verse plays with marginal stage directions. Scholarly editions drowning in footnotes. Collections of letters. Poetry where the line break is the argument. For these, the deterministic pipeline degrades — and the reader is left with something that looks like a formatting accident.

The AI Compositor is a one-time, on-demand reprocessing pass for any edition. The reader taps `RESET THE TYPE`, and the compositor studies the book's structure, identifies what it is, and sets it correctly.

## What it looks like

In the editor's top strip, when an edition is open: a secondary action, visible only when the current edition has known cleanup issues or is of a non-novel format. Or simply: always available, quietly. `RESET THE TYPE` in Umber Smallcaps, hover Brick.

Tapping it opens a broadside:

```
RESET THE TYPE
──────────────────────────────────

The compositor will restudy this edition
and re-set it from the original source.

Any markings you have made will be replaced.

This cannot be undone.

  KEEP MY MARKINGS       RESET AND REFILE
```

`RESET AND REFILE` is in Brick rules. Confirming triggers the reprocessing. The edition flips to `IN SETTING` status in the library, and the AI compositor runs against the raw text from `cached_books`. When it completes, the new markdown replaces the reader's edition.

The compositor understands: play format (act/scene structure, speech attribution, stage directions), verse (line endings preserved, stanzas as groups), footnote-heavy text (footnotes moved to endnotes and collected cleanly), multiple-author collections (each piece properly headed). It handles what the deterministic pipeline cannot, without hallucinating text.

## Key details

- The AI compositor operates on `cached_books.raw_text` — it always starts from the raw source, never from a partially-processed version.
- The result is stored in a new column `cached_books.ai_cleaned_markdown` alongside the deterministic `cleaned_markdown`. New reader fillings of the same book can select which version to use based on the book's format.
- The reader's personal markings (highlights, marginalia, journal entries) are preserved. Only the underlying `markdown_content` is replaced.
- The compositor is an Ilya Pro feature.
- If the deterministic cleanup is actually fine, the compositor can confirm that: `The type is already well set. No changes were needed.`

~~~
AI call via SDK: pass the raw_text (or the first ~100KB of it plus structural samples) with a system prompt describing Gutenberg format artifacts and the desired markdown output conventions. The model identifies the format type first, then returns structured markdown. Store the result in `cached_books.ai_cleaned_markdown`. A new `reprocessEditionWithAI({ userBookId })` method handles the full flow: fetch raw from cache, AI call, store new markdown, update user_books row.
~~~
