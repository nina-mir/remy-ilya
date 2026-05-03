---
name: The Annotated Edition
description: Hover any archaic word, obscure allusion, or untranslated phrase and a brief gloss appears — the AI reading alongside you as a discreet, well-read companion.
effort: large
status: planned
---

A reader working through Middlemarch encounters "the stealthy convergence of human lots." They know what it means, mostly. A reader tackling Leskov in a nineteenth-century translation encounters a word that no longer exists. A reader in *The Brothers Karamazov* hits three lines of French and remembers they don't speak French. The Annotated Edition handles all of this — not as a dictionary link, not as a Wikipedia popup, but as a brief gloss in Ilya's own voice, on demand.

## What it looks like

In Read Mode, when a reader long-presses a word or short phrase (or double-clicks on desktop), two actions appear alongside `MARK THIS PASSAGE`: `GLOSS THIS`. Tapping it returns a brief inline annotation — two to four sentences — that appears directly below the line in a slightly inset block:

```
  ┆  "sempiternal" — Everlasting; of endless duration. From the
  ┆  Latin sempiternus, combining semper (always) and aeternus
  ┆  (eternal). Browning used it to mean something closer to
  ┆  "unvarying" than merely "long."
```

The gloss block is set in italic IM Fell at 14px, Umber Soft, with a Hairline left-border rule in Ochre — exactly like the editor's blockquote styling, but inset further to signal it is not part of the text. A `DISMISS` secondary action in Umber closes it.

Glosses can be saved: a `KEEP THIS NOTE` action converts the gloss into a margin note (a marginalia entry) attached to the selected passage. The reader owns the text; they own the annotation.

For foreign phrases, the gloss leads with a translation, then adds brief context: `(French) "I know nothing of it, monsieur." — Used here in its conventional dismissive sense; Dostoevsky often punctuates social humiliation with French.`

## Key details

- Glosses are generated on demand, never pre-computed. Each `GLOSS THIS` call sends the selected text plus a window of surrounding context (~200 words) to the AI.
- The AI is instructed to be brief, precise, and to match Ilya's voice: no fussiness, no academic hedging, no exclamation marks. The well-read friend.
- Glosses for common words or obvious phrases are gently deflected: `— that is simply the older spelling of "colour." Nothing further is needed.`
- Glosses are not stored unless the reader saves them. The generation is ephemeral.
- The Annotated Edition is an Ilya Pro feature. Free readers can use `GLOSS THIS` a limited number of times per month (perhaps five); Pro readers have unlimited glosses.
- The feature appears only in Read Mode, not in Mark Up mode. This reinforces the separation of reading and editing.

~~~
Method `glossPassage({ userBookId, selectedText, contextBefore, contextAfter })`. AI call via SDK with a tightly-constrained system prompt: return only the gloss text (2-4 sentences), no preamble, no formatting, no markdown. The response is rendered directly into the gloss block component. Rate limit enforcement: track gloss count per user per billing period in a lightweight `usage` table.
~~~
