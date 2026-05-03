---
name: The Front Page
description: A curated section at the top of the library that suggests what to read next — editor's picks, seasonal selections, and works the reader hasn't yet encountered.
effort: medium
status: planned
---

Seventy thousand public domain works, and no one knows where to start. Most readers arrive knowing one or two titles. The Front Page tells them what else they should know — in Ilya's voice, with Ilya's conviction, like the opening spread of a literary magazine.

## What it looks like

Below the masthead and above the reader's personal library, a new section: `FROM THE EDITORS` in Smallcaps Label, Ochre. Beneath it, three to five curated recommendations, each one a typographic listing identical to the library's but with an editorial note beneath the author byline — two to three sentences of recommendation in italic IM Fell, Umber Soft, that explain why this work, why now.

```
FROM THE EDITORS
──────────────────────────────────────────────

THE RUSSIAN WINTER · A SEASONAL SELECTION

The Overcoat                                 ← Cormorant Headline
by Nikolai Gogol                             ← italic byline
"Everything begins with Gogol's Overcoat,"  ← italic editorial note
Dostoevsky supposedly said. Whether he
did or not, it's true. Fourteen pages.
FILE THIS EDITION →                          ← secondary action

─────────────────────────────────────────────
```

The `FILE THIS EDITION →` link initiates import immediately, without navigating to the /file screen. The edition appears below, in `IN SETTING` status, while the reader continues reading the front page.

The front page content is curated by an admin interface (a separate admin role added to the users table). One human editor updates it — weekly, or for seasonal events. The recommendations are grouped under a themed kicker (`THE RUSSIAN WINTER`, `WORKS OF ONE AFTERNOON`, `THE GOTHIC SEASON`).

## Key details

- The front page content is stored in a `featured_lists` table: a list of curated collections, each with a kicker, and an ordered list of `gutenberg_id` + editorial note pairs.
- The front page appears only to readers who are logged in. It is part of the library, not a marketing page.
- Recommendations that the reader has already filed appear with `ALREADY ON THE SHELF` instead of the file action, in Umber Faint italic.
- Seasonal scheduling: each featured list has an optional `active_from` / `active_until` date range. The app shows the currently active list.
- An eventual extension: personalizing the front page based on what the reader has filed. "Because you filed Dostoevsky, here is Tolstoy." But the first version is entirely human-curated.

~~~
New table: `featured_lists` — kicker (text), editorial_note (text), items (JSON array of { gutenberg_id, title, author, editorial_note }), active_from (number, optional), active_until (number, optional), created_at. New method `getFeaturedList()` returns the currently active list (active_from <= now <= active_until, or the most recently created if no date range). Admin method `setFeaturedList({ ... })` gated to role 'admin'.
~~~
