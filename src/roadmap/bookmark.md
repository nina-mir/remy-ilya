---
name: The Bookmark
description: Your reading position saved to the cloud — open Ilya on any device and land exactly where you left off.
effort: small
status: planned
---

Position memory shipped in the MVP — but it lives in localStorage, per device, per browser. A reader who files Middlemarch on their laptop and reaches for their phone finds the book open at page one. The Bookmark promotes that localStorage entry to a server-side record: one position per reader per edition, updated as they read, restored wherever they open the book.

The reader notices it only when it works.

## What it looks like

No UI. No affordance. The reader opens their phone, taps the book, and lands at the paragraph they left three hours ago on their laptop. That is the entire feature.

## Key details

- New `read_position` JSON column on `user_books`: `{ headingId, scrollY, updatedAt }`.
- The existing scroll-pause debounce (800ms) now fires a backend call alongside the localStorage write — the two run in parallel, no latency added to the reading experience.
- On editor mount: fetch the book record, compare the server `updatedAt` to the localStorage timestamp, restore whichever is fresher. If neither exists, open at the top.
- If the network call fails, localStorage is the fallback. The reader is never left at page one.
- No UI exposed. The sync is invisible infrastructure.

~~~
Add `read_position` JSON column to `user_books`. New backend method `saveReadPosition({ bookId, headingId, scrollY })`, called from the existing debounced scroll handler. On editor mount, compare server updatedAt with localStorage ilya:read-position:v1:{id} timestamp and restore the fresher record.
~~~
