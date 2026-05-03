# Two-minute demo script

A walk-through that shows the most compelling parts of Ilya in roughly two minutes. Read it aloud while clicking, or use it as a script for a presenter who doesn't know the app.

The whole script assumes you arrive at **ilya.msagent.ai** in a fresh browser session (no signed-in user). If you've already signed in, sign out from the library footer first so you can show the welcome flow.

---

## 0:00 — The masthead

> "This is Ilya. A personal classics workshop."

Land on the entry page. The `Ilya` masthead settles in over Linen Cream — the rules slide outward, the wordmark fades up from below. Beneath it, the tagline: *A personal classics workshop.*

> "Sign in is by email — six-digit code, no password, no marketing."

Type your email. Click **Request a Code**.

## 0:20 — Verification

> "The code arrives, you type it, you're in."

Type the six digits across the boxes — they auto-advance, they accept paste. The flow ends with a quiet success state, and the app navigates to the library.

## 0:35 — The welcome books

> "A new reader doesn't land on an empty shelf. Three classics file themselves automatically — Pride and Prejudice, The War of the Worlds, Martin Eden."

Watch the library page paint. The masthead in full editorial dress — Vol. I, the wordmark, the dateline — and three rows below filling in. Each row shows `IN SETTING` in burnt ochre with a small pulsing dot while the text fetches and processes, then resolves into a ready edition.

> "This is the import pipeline running in real time. It's stripping the Project Gutenberg boilerplate, removing illustration markers, preserving dedications, framing footnotes, restoring curly quotes — turning a plain-text data file into a typeset book."

## 1:05 — Open Pride and Prejudice

Click on **Pride and Prejudice** once it's ready.

The editor opens. The book's title sits centred in italic Cormorant Garamond at the top. Beneath it, *by Jane Austen* in italic IM Fell. A short rule. Then the Hugh Thomson dedication — preserved from the 1894 edition, set as a centred italic block. Below that, the PREFACE in small-caps, then the body of the novel itself, justified, set in IM Fell English, with drop caps at chapter openings and centred three-dot ornaments between chapters.

> "This is what a Project Gutenberg edition looks like when you treat it like a book instead of like a text file."

## 1:25 — Chapter Navigation

Tap **CONTENTS** in the top chrome.

A drawer slides in from the right edge. Every chapter listed in order, set in small-caps. Tap any chapter — the drawer closes, the page smooth-scrolls to that chapter heading.

> "Chapter navigation that works the way navigation should work — outside the contenteditable surface, no fighting with the editor for clicks."

## 1:45 — Mark it up

Select a passage in the prose. A small floating toolbar appears with bold, italic, headings, blockquotes, links. Make a change.

The save indicator in the centre of the chrome shifts from quiet to `IN SETTING` in burnt ochre, then to `FILED — at HH:MM` once auto-save lands.

> "Two-second auto-save. Your annotations stay. Your reading copy is yours."

## 1:55 — Auto-resume

Click **← THE LIBRARY** to go back. Click Pride and Prejudice again.

The editor lands you exactly where you were — same paragraph, same scroll position. No "welcome back" banner, no jolt.

> "It remembers. That's Ilya."

---

## Buffer points (if you have extra time)

- **The smart filing input.** Click `＋ FILE A NEW EDITION` from the library. Show that you can paste a Gutenberg URL, type `1342`, or search free-text — all in one input. The italic helper line below explains what's been recognised.
- **The Withdraw broadside.** Hover any library row, tap the small `WITHDRAW` link, see "A NOTICE FROM THE LIBRARIAN."
- **The Colophon.** From the entry page or the library footer, tap `COLOPHON` for the maker's notice — links to your published pieces, GitHub, and email.

## What to NOT show

- Don't try to file a really obscure book live — the pipeline can degrade on weird editions and you don't want to debug on stage.
- Don't open a giant book mid-demo (a ~400-page novel takes a beat to render the first time). Use the welcome books or the cache hits.
- Don't promise features that are on the roadmap as if they're shipped. Highlights, marginalia, AI Compositor, Reading Circles — all on the roadmap, all in the pitch deck, none in the live app.
