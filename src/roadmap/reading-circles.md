---
name: Reading Circles
description: Two to eight readers share an edition and each other's annotations — a private reading group where the margins become a conversation.
effort: large
status: planned
---

The most important conversations about books happen between two or three people who have read the same copy. Reading Circles makes this possible in Ilya — a private, intimate reading group built around a shared edition, where every highlight and margin note is visible to every member. Not a forum, not a comment thread. A shared annotated copy.

## What it looks like

From any edition in a reader's library, a new option in the top strip: `CIRCLE`. It opens a broadside that lets the reader either create a new circle for this book or join one via a short invite code.

**Creating a circle:** The reader gives the circle a name (optional, defaults to the book title), sets a reading pace (optional: a chapter per week), and gets a six-character invite code in Ochre at 28px, like a colophon. They share that code with others. When someone joins, their name appears in the circle's member list.

**In the editor, in circle mode:** The reader's own highlights are ochre, as usual. Other members' highlights are rendered in a muted Prussian underline, with a small marginal initial (the member's first letter, in italic Cormorant, Prussian) at the outer edge of the line to indicate attribution. Tapping a member's highlight shows their margin note, if they've left one, in the margin — with their name as a kicker.

This creates an annotated copy where three readers' different reactions to the same passage are visible, each in their own voice, each in their own margin.

**The circle's activity strip:** Below the masthead in the library, for books that belong to a circle, a brief activity note: `— two new notes in Chapter IV, from Madeleine and Oscar.`

## Key details

- A circle is limited to eight members. This is a constraint in service of intimacy, not a technical limitation.
- Circles are private. There is no public directory of circles. Members join only by invite code.
- All annotations shared in a circle remain private to the circle. They are not visible to anyone outside it.
- A reader can be in multiple circles for different books, but only one circle per edition.
- The circle can have a pace: a target chapter per week or per fortnight, displayed as a quiet kicker on the edition in the library. The app does not nag about the pace. It simply shows it.
- A member can leave a circle, which removes their annotations from all other members' views.
- Reading Circles is a Pro feature: only Pro readers can create circles. Pro members can join circles created by others (even on the free tier) once a circle creator invites them.

~~~
New table: `circles` — name (text), book_gutenberg_id, invite_code (text, unique, 6 chars), pace (text, nullable), created_by (User), created_at. New table: `circle_members` — circle_id, user_id, joined_at. Extension to `highlights`: `circle_id` (nullable, foreign key). When a highlight has a `circle_id`, it is visible to all members of that circle. New methods: `createCircle`, `joinCircle({ inviteCode })`, `leaveCircle({ circleId })`, `getCircleAnnotations({ circleId, userBookId })`. The frontend overlays circle members' highlights using the same Tiptap decoration system, differentiated by color and marginal initials.
~~~
