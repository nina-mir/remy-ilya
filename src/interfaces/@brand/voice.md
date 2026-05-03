---
name: Voice & Terminology
description: The well-read friend. Quiet, confident, occasionally dry, never performative.
---

# Ilya, Voice

## The Voice

Ilya speaks like a friend who reads, really reads, the kind who lends you a hardback they've underlined and tells you to take your time with it. Not academic, not stuffy, not "literary" in the affected sense. Confident enough to use a word like *edition* when most apps would say *book*. Confident enough to leave silence where another product would shout.

The voice is modern in restraint, classical in vocabulary. We are not larping the 1880s. A user landing on Ilya in 2026 should think "someone took this seriously," not "someone is doing a bit."

## Cadence

- Short sentences. Periods, not exclamation marks. Almost never a question mark in copy that isn't asking the reader something.
- Em-dashes are welcome, they're the punctuation of considered prose.
- Semicolons are welcome where they earn their keep.
- Avoid contractions in headlines and labels ("Do not save" not "Don't save"). Use them in body prose where they sound natural.
- The Oxford comma is non-negotiable.
- Numbers under one hundred are spelled out in body prose; numerals in metadata and labels.

## Terminology, the House Style

This is binding. Replace any of the left-column words with the right column when writing copy.

| Common app word | Ilya's word |
|---|---|
| Book | Edition (when emphasizing the imported, edited copy) or Volume (when emphasizing the work) |
| Library, My books, Collection | The Library |
| Add, Import, Upload | File (verb), Filing (gerund), Filed (past) |
| Save | Set (in the typographic sense), as in "Set the changes". Or simply File. |
| Saved | Set or Filed |
| Delete, Remove | Withdraw (from the library) |
| Edit | Mark up, or simply Edit |
| Search | Find |
| Loading | "Fetching the edition…" / "Composing…" / "Setting type…" |
| Error | Never the word "error" in user-facing copy. See errors section below. |
| User, Profile | The Reader |
| Sign in, Log in | Enter |
| Sign up | Take up a subscription (long form) or Subscribe (short form, for buttons) |
| Sign out | Withdraw |
| Dashboard, Home | The Library (the home screen IS the library) |
| Settings | House rules |
| Notification | Dispatch |
| Recent | Lately filed |
| Untitled | An untitled edition |
| Draft | Draft is fine, or "In setting" if more flavor is wanted. |

## Specific Copy

Use the following copy verbatim where reasonable.

### The auth (entry) screen

- Top kicker (Brick): `LECTORI · SALUTEM`
- Headline (Cormorant): `Take up the reading.`
- Body (italic IM Fell): `Ilya is a personal classics workshop. File public domain editions, mark them up at your leisure, and keep your reading copies on a shelf that only you can see.`
- Email field label: `YOUR ADDRESS`
- Email field placeholder: `e.g. ada.lovelace@post.org`
- Submit button: `SEND THE CODE`

After submit:

- Kicker (Ochre): `A DISPATCH HAS BEEN SENT`
- Body: `Six characters, by post — to {email}. They will arrive within the minute.`
- Resend (after 30s): `request another dispatch` (italic link)

### Verification step

- Headline: `Six characters.`
- Body: `Enter them in the order they arrived.`
- On success: a 400ms fade through Linen Cream into the library. Do not show "success", success is silent.
- On failure: the six digit boxes' rules turn Brick, and a single line below in Brick: `— those characters do not match. Try again.`

### Empty library

- Kicker (Ochre): `THE SHELF IS EMPTY`
- Headline: `Your library awaits its first edition.`
- Body: `Paste a Project Gutenberg address, search by title or author, or enter a Gutenberg ID. Ilya will fetch the work, set it cleanly into chapters, and file it here for you.`
- CTA: `FILE AN EDITION` (primary button style, typographic with rules)

### Library list, entry rendering

A filed entry:

```
[FILED · 12 NOV]                    ← kicker, ochre, smallcaps
Crime and Punishment                ← Cormorant 28
by Fyodor Dostoevsky                ← italic byline, Umber Soft
last marked up — three days ago     ← caption italic, Umber Faint
─────────────────────────────────── ← hairline rule
```

A draft or pending edition:

```
[IN SETTING]                        ← kicker in Brick
Anna Karenina                       ← Cormorant 28, color Umber
by Lev Tolstoy                      ← italic byline
fetching chapter VII…               ← caption italic, Umber Soft
─────────────────────────────────── ← hairline rule
```

### Import screen

- Screen kicker: `FILE A NEW EDITION`
- Headline: `What would you like to read?`
- Smart input label: `BY ADDRESS, TITLE, AUTHOR, OR ID`
- Placeholder (italic): `e.g. Middlemarch · George Eliot · 145 · gutenberg.org/ebooks/145`
- While searching: `consulting the catalogue…` (italic, Umber Soft, set in place of results)
- No results: `— nothing in the catalogue matches that. Try a title, an author's surname, or the address of the work on Project Gutenberg.`
- On import success: page fades into the editor for the newly filed edition. No toast. No "imported successfully!" The edition simply opens.

### Editor

- Top strip (left to right, all Smallcaps Label): `← THE LIBRARY` · `EXPORT` · `WITHDRAW` (this last in Brick).
- Folio (top right, italic): `VOL III · CH II · p. 47`.
- Unsaved indicator: when changes are pending, a single Brick rule appears below the top strip and the kicker `IN SETTING` appears at the top right replacing the folio's first line. When set: `FILED — at 14:32` (Ochre, fades to Umber Faint after 4 seconds, but does not disappear).

### Errors and failures

The word "error" never appears. Failures are framed as the publication encountering a problem, in editorial voice, prefixed with an em-dash.

| Situation | Copy |
|---|---|
| Network failure | `— the wire has gone quiet. Try again in a moment.` |
| Bad URL on import | `— that address does not lead to a known edition. Project Gutenberg works typically begin with gutenberg.org/ebooks/.` |
| Failed login code | `— those characters do not match. Try again.` |
| Server error | `— the press has stopped. The editors have been notified.` |
| Unsaved changes warning (on navigate away) | `Set your changes before withdrawing? — Unset changes will be lost.` Buttons: `SET AND CONTINUE` / `LEAVE WITHOUT SETTING` (the second in Brick) |
| Withdraw confirmation | Kicker `ATTENTION`. Headline: `Withdraw this edition from the library?` Body: `The edition and any markings you've set will be removed. This cannot be undone.` Buttons: `KEEP IT` (default, Umber rules) / `WITHDRAW` (Brick rules) |

### Loading and pending states

- Initial library fetch: `gathering the shelf…`
- Importing a new work: `fetching the edition…` then `setting type…` then `filing…`
- Saving edits: nothing visible during the request. On completion, an Ochre kicker fades in: `FILED — at 14:32`.

### Empty editor (newly filed edition, no edits yet)

The editor opens to chapter one with the drop cap fully rendered. There is no empty state, no "click here to start editing" overlay. The text is editable. The user discovers this by clicking. Trust the reader.

## What the Voice Refuses

- Exclamation marks in product copy. Allowed only inside the actual book content, which we don't write.
- Emoji. Ever.
- "Welcome back!" / "Hey there!" / first-person greetings of any kind.
- "Awesome!" / "Great choice!" / praise for user actions.
- "Oops!" / "Whoops!" / cute error voice.
- "Pro tip:" / "Did you know:" / "Fun fact:"
- Marketing CTA verbs in product copy ("Unlock," "Discover," "Get started").
- The phrases "your books," "my library," or "personal collection". These are externalizing. Ilya's library IS the user's library, addressed in second person where address is needed.
