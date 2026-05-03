---
name: Reading Streaks
description: Tracks how many consecutive days the reader has returned to read — a quiet record of the habit, set in the masthead like the issue number.
effort: small
status: planned
---

Reading is a practice, not an event. Ilya should quietly note how many days in a row a reader has returned. Not a gamified system with badges and fire icons. A record. The kind a careful reader keeps for themselves.

## What this item is, and is not

This roadmap item used to bundle two distinct features under one heading: position memory (where the reader left off) and the consecutive-days streak. Position memory has shipped — see the History below. The streak is what remains.

## The streak, in the masthead

The library's dateline already shows `VOL I · NO {sequence}`. Beside or beneath this, a quiet addition on days when there is something to note: `{N} CONSECUTIVE DAYS` in Smallcaps Label, Umber Faint. Not prominent. The kind of thing a reader notices after a week or two. On day one, it does not appear.

## Progress within an edition

A future companion to the streak: beneath the title and byline in the editor, a quiet folio line: `CH. III OF XIV · APPROXIMATELY 87 PAGES REMAINING`. Italic IM Fell, Umber Faint. Computed from word count. Roadmapped alongside the streak; either could ship without the other.

## Key details

- A "reading day" is recorded when a reader opens any edition and scrolls at least one viewport height. Consecutive days are computed from a `reading_days` array on the user row (a list of ISO date strings, deduped server-side).
- The streak count is derived client-side from the current user data on library load — no extra API call.
- If a reader has not read in two or more days, the streak resets. The app does not comment on this.
- Estimated pages remaining uses a simple word count: total remaining words / 300. Displayed as "approximately {N} pages" in prose form, not a progress bar.

~~~
New columns: `users.reading_days` (text[], default []). New method `recordReadingDay()` called from the editor on first qualifying scroll per session. Server side: append today's ISO date to `reading_days` if not already present.

The streak rendering hooks into the existing dateline span on `LibraryPage.tsx`. Stack a Smallcaps Label below the byline on days when the streak ≥ 2.
~~~

## History

- **2026-05-03** — Position memory shipped. The reader returns to where they left off in every edition automatically, no UI affordance — they simply land at the right spot. Stored in `localStorage` per edition (`ilya:read-position:v1:{id}`), per device. The implementation captures the topmost-visible heading id (preferred) plus the raw scrollY (fallback), saves on scroll-pause (debounced 800ms), and restores via `requestAnimationFrame` after the editor settles. Polling-driven re-renders are suppressed with a `hasResumedRef` so the reader isn't re-snapped while reading. See `src/interfaces/web.md` "Auto-resume reading position" for the full implementation notes. Promoting position memory from per-device localStorage to backend-stored is a follow-up that lines up naturally with future bookmarks.
