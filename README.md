# Ilya

*A personal classics workshop.*

File public domain editions, mark them up at your leisure, and keep your reading copies on a shelf that only you can see.

**Live at [ilya.msagent.ai](https://ilya.msagent.ai)**

## What it does

Ilya turns the corpus of [Project Gutenberg](https://www.gutenberg.org) into a personal classics library you can actually read in. You file an edition by pasting a Gutenberg URL, typing a numeric ebook ID, or searching by title or author. A deterministic processing pipeline takes the raw ASCII text — header and footer stripped, illustration markers removed, dedications preserved, chapters and footnotes detected, curly quotes and em-dashes restored — and produces a clean reading copy set in editorial typography. You read in a Tiptap editor styled to look like a typeset book: Cormorant Garamond for display, IM Fell English for body, drop caps at chapter openings, three-dot ornaments between chapters. You mark it up. It auto-saves. You return to where you left off.

When you sign up, three classics arrive on your shelf automatically — *Pride and Prejudice*, *The War of the Worlds*, *Martin Eden* — so you don't land on an empty page.

## What's in it

- **Editorial design system.** Linen Cream surfaces, Umber Ink typography, Burnt Ochre and Brick accents. No rounded corners, no shadows, no gradients. Built to feel like a printed broadside, not a SaaS dashboard.
- **Smart filing.** One input that classifies pasted Gutenberg URLs, raw ebook IDs, and free-text searches automatically.
- **Real-time import animation.** Filed editions arrive in `IN SETTING` state and resolve into ready editions as the pipeline progresses — a built-in demo of the typesetting work.
- **Deterministic Project Gutenberg processing pipeline.** Pure-JS, no AI for v1. Handles the full range of structural artifacts in the corpus: nested illustration markers, multi-paragraph italic blocks, decorated book dividers (`Book the First — Recalled to Life`), inline-footnote sections that flow as a single paragraph, orphaned chapter titles transcribed on a separate line. See `dist/methods/src/common/processGutenbergText.ts`.
- **Tiptap editor with editorial typography.** Drop caps after chapter headings. `<hr>` rendered as a centred three-dot ornament. Justified prose on desktop, left-rag on phones.
- **Chapter Navigation drawer.** Slides in from the right edge with a live outline of every heading in the document. Tap a chapter to smooth-scroll there.
- **Auto-resume reading position.** No UI affordance — the reader simply lands where they left off.
- **Withdraw broadside.** A single shared confirmation modal across editor, library row, and drawer footer.

## What's on the roadmap

The MVP shipped May 3, 2026. Documented in `src/roadmap/` with priorities and effort estimates:

- **The Annotated Edition** — hover any archaic word, obscure allusion, or untranslated phrase for a brief AI-generated gloss
- **The AI Compositor** — a one-tap AI pass for editions the deterministic pipeline can't handle cleanly (poetry, plays, scholarly footnotes)
- **Wax-Pencil Highlights** and **Marginalia** — persistent passage marks and notes
- **Read Mode** — distraction-free reading view, separate from editing
- **Reading Streaks** — a quiet record of consecutive reading days
- **Daily Dispatch** — a morning email with one passage from a filed book
- **The Printed Edition** — order a physical bound copy of any marked-up edition
- **Public Shelves**, **Reading Circles**, **Export**, **The Front Page**, **Reading Journal**

## Project shape

```
mindstudio.json              app manifest
src/
  app.md                     authoritative spec
  interfaces/
    @brand/                  colors, typography, visual identity, voice
    web.md                   web interface spec
  roadmap/                   one .md per planned feature, plus pitch deck
dist/
  methods/                   backend (TypeScript, @mindstudio-ai/agent)
    src/
      common/                shared helpers — processing pipeline lives here
      tables/                database schema
      *.ts                   one file per method
  interfaces/
    web/                     Vite + React + Tiptap + Zustand frontend
```

## Stack

- **Backend:** TypeScript methods on `@mindstudio-ai/agent`. SQLite-managed tables. Email-code authentication.
- **Frontend:** Vite + React + Tiptap (with the official Markdown extension) + Zustand + Wouter + SWR.
- **External:** [Gutendex](https://gutendex.com) for catalogue search, [Project Gutenberg](https://www.gutenberg.org) for the actual book text.
- **AI:** none in v1. The pipeline is intentionally deterministic; the AI Compositor on the roadmap will introduce LLM-driven cleanup as an opt-in feature.

## Designed and built by

[Nina Mir](https://nina-mir.github.io/words/) · [github.com/nina-mir](https://github.com/nina-mir) · [ninamirf@gmail.com](mailto:ninamirf@gmail.com)
