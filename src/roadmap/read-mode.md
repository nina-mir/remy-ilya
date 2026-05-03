---
name: Read Mode
description: A dedicated reading mode, separate from editing — no toolbar, no controls, just the text and the reader.
effort: small
status: planned
---

The editor is for marking up. Reading is different. In Read Mode, the toolbar vanishes, the top strip shrinks to a single folio line, and the text takes everything. It is the difference between sitting at a writing desk and settling into a chair.

## What it looks like

A toggle in the editor's top strip: `READ / MARK UP` in Smallcaps Label, switching between modes. The transition is a 120ms fade — no slide, no drama. In Read Mode:

- The floating selection toolbar does not appear.
- The fixed top strip collapses to show only the chapter title on the left and the folio on the right. Both in italic IM Fell, Umber Soft. It does not feel like a bar. It feels like a running head.
- `MARK UP` remains as a quiet secondary label at the far right for when the reader wants to return.
- The reading measure tightens slightly: 60ch on mobile, 68ch on desktop. The typography breathes more.
- On mobile, the top strip disappears entirely on scroll down and reappears on scroll up — but only the folio line, a whisper of navigation.

## Key details

- Read Mode is the default when a book is first opened after import. The reader has not marked it up yet; reading comes first.
- Keyboard shortcut: `Cmd/Ctrl + Shift + R` toggles between modes.
- Read Mode state is persisted per edition in localStorage. A reader who always marks up will always open in Mark Up mode.
- In Read Mode, text selection is still possible — it is needed for the next feature, Highlights.
- The drop cap animation (400ms fade-in on first chapter load) applies in both modes.

~~~
Implementation: a boolean `readMode` flag in the editor's local state. Toggle via the top strip control or keyboard shortcut. In read mode, conditionally render the floating toolbar and simplify the top strip. Tiptap's `editable` prop is set to `false` in read mode — this also naturally prevents the virtual keyboard from opening on mobile when the reader taps to scroll.
~~~
