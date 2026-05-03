---
name: Public Shelves
description: A reader can choose to make their library visible to others — a window into what they're reading, shareable as a link.
effort: medium
status: planned
---

A reader's shelf is one of the most personal things they have. Showing it to someone is an act of trust. Public Shelves gives readers the option to make their library visible — not to everyone by default, not with engagement mechanics, but quietly, as a shareable link, like handing someone a page from your reading diary.

## What it looks like

A `MAKE THE SHELF PUBLIC` option in House Rules. When enabled, the reader's library becomes accessible at a URL: `ilya.app/shelf/{handle}` where `{handle}` is either a chosen name or a derived identifier. The reader sets their handle once.

The public shelf looks like the private library — exactly the same layout, same masthead, same typographic listings — but with one difference: there is no `FILE NEW` or `WITHDRAW` action, and the folio below the masthead reads `THE SHELF OF {Reader Name}` in Smallcaps Label instead of the reader's personal dateline.

Each edition on a public shelf shows its kicker (`FILED · 12 NOV`), title, author, and — optionally — a brief reader's note: one or two sentences the owner has written about why this book is on their shelf. This note is distinct from marginalia; it is a shelf note, set in the same italic IM Fell, Umber Soft, beneath the author byline. Entirely optional.

Visitors can file any edition on a public shelf into their own library directly: a `FILE THIS EDITION` secondary action appears on hover, beside the author byline.

## Key details

- Shelves are opt-in, private by default. A reader can make their shelf public or private at any time.
- The handle is unique, 3-30 characters, and can only be set once (to prevent squatting or link-swapping). Display name is separate and can be changed freely.
- Shelf notes (optional per-edition notes for public context) are stored in a new column `user_books.shelf_note` (text, nullable). Visible only on the public shelf, not in the private editor view.
- Public shelves do not show reading progress, scroll position, highlights, marginalia, or journal entries. Only the list, the filing dates, and the shelf notes.
- A reader can share their shelf URL via a `SHARE THE SHELF` secondary action in House Rules, which copies the URL to clipboard (with an editorial confirmation: `the address has been copied`).

~~~
New columns: `users.shelf_public` (boolean, default false), `users.shelf_handle` (text, nullable, unique), `users.shelf_display_name` (text, nullable). New column: `user_books.shelf_note` (text, nullable). New public method `getPublicShelf({ handle })` (no auth required) returns shelf metadata + edition list with shelf notes only. New route `/shelf/:handle` renders the public shelf view.
~~~
