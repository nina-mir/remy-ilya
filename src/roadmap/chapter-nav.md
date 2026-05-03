---
name: The Contents
description: A chapter navigation drawer that lists every heading in the edition, letting readers jump through long works without losing their place.
effort: small
status: done
---

Great Expectations has fifty-nine chapters. Crime and Punishment has six parts. Long books need navigation, and the navigation should feel like turning to the index of a well-bound volume, not opening a sidebar.

## What shipped

A `CONTENTS` label sits in the editor's top strip next to "← THE LIBRARY", in Smallcaps Label. Tapping it slides a drawer in from the right edge over the reading surface. On desktop the drawer is 360px wide; on mobile it covers the full screen as a sheet.

Inside the drawer, every H2 / H3 / H4 heading in the rendered document appears as a tappable row, indented by depth. H2 chapters render in IM Fell English SC small-caps. H3 subsections appear indented in italic IM Fell. Hairline rules between entries.

Tapping a row closes the drawer and smooth-scrolls the page to that heading. Esc, the backdrop, or × CLOSE all dismiss without scrolling.

If the edition has no detectable headings, the CONTENTS label is hidden in the chrome.

## Key details

- Headings are walked live from the rendered editor DOM via a `MutationObserver`. The walker assigns deterministic slug IDs to every heading and publishes a typed list to React state. Edits that add or remove headings keep the drawer in sync.
- The drawer lives entirely outside the editor's `contenteditable` surface, so click handling is normal. (An earlier inline-link implementation fought ProseMirror's cursor-positioning behaviour and was abandoned.)
- Body scroll is locked while the drawer is open so the page underneath does not drift. Scroll restores on close.

## History

- **2026-05-03** — Built the drawer. Removed inline TOC clickability from the import pipeline (the imported `## Contents` block now renders as plain-text chapter labels). The drawer replaced both the inline links and the never-shipped fixed-column desktop layout from the original spec — that fixed-column treatment is left for a future polish if the demand materialises.
