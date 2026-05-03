---
name: The Daily Dispatch
description: A morning email with a single passage from one of the reader's filed books — a quiet summons back to the reading, delivered like correspondence.
effort: medium
status: planned
---

The best reading habit is the one that does not require a decision. The Daily Dispatch sends the reader a passage each morning — one page, from something they have already filed — with a brief note from the editors. It arrives by email. It looks like a letter from a publication that knows you. The reader opens it, reads the passage, and either returns to the book or does not. Either is fine. The dispatch has done its work.

## What it looks like

A daily email, formatted in HTML to match the Ilya editorial aesthetic as closely as email clients allow: cream background, Cormorant and Georgia fallback for headings, the Ilya wordmark at the top, a double-rule beneath it. The passage fills the center of the email. Below it: `— from {Title}, by {Author}` in italic. Then a single link: `CONTINUE READING` which opens the edition at the passage's position.

The editorial note (one to three sentences) appears above the passage, set in italic: a brief observation on the passage, or on why this section matters, or simply a note on the weather in the novel's setting. In Ilya's voice: quiet, informed, not performative.

The passage itself is chosen by the AI, based on where the reader currently is in the book: one to two pages ahead of their last-saved scroll position. It does not spoil. It invites.

**Opt-in.** The dispatch is not on by default. A reader enables it from their House Rules (settings) page, which becomes available once this feature ships. They choose: daily or weekly. They can pause or stop at any time. No dark patterns.

## Key details

- A cron job runs each morning (7 AM in the reader's timezone, derived from a timezone preference captured at opt-in).
- For each opted-in reader, the job selects the edition the reader has most recently engaged with, extracts a passage of ~250 words starting just after their last scroll position, and generates the editorial note via AI.
- If the reader has no filed editions, the dispatch uses a Gutenberg classic recommended from the current front page selection.
- Email delivery via the SDK's email send action.
- The editorial note is generated fresh for each dispatch, but the system prompt is strict: two to three sentences maximum, in Ilya's voice, no summaries of the full novel, no spoilers.
- The dispatch email has a single-click unsubscribe in the footer: `stop the dispatch` as an italic link.

~~~
New columns: `users.dispatch_enabled` (boolean, default false), `users.dispatch_frequency` ('daily' | 'weekly'), `users.dispatch_timezone` (text, e.g. 'America/New_York'). New cron interface that runs the dispatch logic. Method `sendDailyDispatch({ userId })` selects the passage, generates the editorial note via AI SDK call, and sends the email via SDK email action. Settings page at `/house-rules` for opt-in configuration.
~~~
