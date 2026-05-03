---
name: Typography
type: design/typography
description: Cormorant Garamond for headlines, IM Fell English for everything else. Two voices, both serious.
---

```typography
fonts:
  Cormorant Garamond:
    src: https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&display=swap
  IM Fell English:
    src: https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&display=swap
  IM Fell English SC:
    src: https://fonts.googleapis.com/css2?family=IM+Fell+English+SC&display=swap

styles:
  Masthead:
    font: Cormorant Garamond
    size: 56px
    weight: 500
    letterSpacing: 0.04em
    lineHeight: 1.0
    case: uppercase
    description: The brand mark when set as type rather than the rendered wordmark image. Mobile scales down to 40px, desktop scales up to 84px on the auth screen. Always set with a single rule above and a double rule below it.

  Display:
    font: Cormorant Garamond
    size: 44px
    weight: 500
    letterSpacing: 0.005em
    lineHeight: 1.05
    description: Book titles in the editor's title area, the very largest screen headlines like "The Library". Mobile scales to 32px. Italic variant available for poetic openings or attributed quotations.

  Headline:
    font: Cormorant Garamond
    size: 28px
    weight: 500
    letterSpacing: 0.005em
    lineHeight: 1.15
    description: Book titles in the library list, chapter headings inside the editor, broadside titles. The workhorse display size. Use weight 500 by default, 600 only for the strongest emphasis.

  Subhead:
    font: Cormorant Garamond
    size: 20px
    weight: 500
    letterSpacing: 0.01em
    lineHeight: 1.3
    description: Section headings within longer screens, sub-headlines inside book chapters, item counts on the library.

  Body:
    font: IM Fell English
    size: 17px
    weight: 400
    lineHeight: 1.55
    description: All reading text and all prose UI copy, bylines, descriptions, paragraph copy in the editor, broadside body, error messages, helper text. The book editor itself sets body at 19px with line-height 1.7 for comfortable long-form reading. IM Fell carries irregular letterforms by design, do not "fix" the slight wobble with text-rendering tweaks.

  Body Italic:
    font: IM Fell English
    style: italic
    weight: 400
    description: Used for attributions, bylines like "by Fyodor Dostoevsky", epigraphs, foreign words, ship names, and any authorial voice in the prose. Set the byline italic at 15px with letterSpacing 0.01em.

  Kicker:
    font: IM Fell English SC
    size: 12px
    weight: 400
    letterSpacing: 0.18em
    case: uppercase
    lineHeight: 1.0
    description: The small, generously tracked all-caps label that sits above a headline like a newspaper kicker. Color is Brick by default. Used for "FILED", "IN SETTING", "FROM PROJECT GUTENBERG", and section labels like "RECENT IMPORTS" or "THE LIBRARY". Always paired with a hairline rule above or below it.

  Smallcaps Label:
    font: IM Fell English SC
    size: 11px
    weight: 400
    letterSpacing: 0.16em
    case: uppercase
    lineHeight: 1.0
    description: Same family as the Kicker but in Umber Ink, used for navigation labels, button text, form field labels, and dateline metadata like "VOL I · NO XIV · MMXXVI". When a label is interactive, color shifts to Brick on hover.

  Folio:
    font: IM Fell English
    style: italic
    size: 13px
    weight: 400
    letterSpacing: 0.02em
    description: Page numbers and unit metadata that sits at the corners of layouts, like "p. 142", "iv", "ch. III". Always italic, always Umber Soft, always with extra optical air around it. Do not use sans-serif tabular figures, let the slight irregularity show.

  Caption:
    font: IM Fell English
    size: 13px
    weight: 400
    lineHeight: 1.45
    description: Photo captions, footnotes, metadata in long form, the ghosted "filed two minutes ago" type. Set in Umber Faint by default.

  Drop Cap:
    font: Cormorant Garamond
    size: 92px
    weight: 600
    lineHeight: 0.85
    description: Used at the opening of every chapter in the book editor. Floats left, occupies four lines of body text. Color is Burnt Ochre. The first three to five words after the drop cap are set in Smallcaps Label style. This is the historical convention and it must be honored.
```

## Implementation Notes

~~~
**Single CSS link.** Load all three faces in one request. Place in `<head>` with preconnect tags to avoid FOUC:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&display=swap" rel="stylesheet">
```

**Reserve heights** with `min-height` on hero containers so the swap doesn't cause layout jump. `font-display: swap` is set automatically by the URL above.

**Do not apply `text-rendering: geometricPrecision`.** IM Fell English's natural irregularity is the entire point. Use the default `optimizeLegibility` and let it breathe.

**Numerals:** Cormorant Garamond's old-style figures are gorgeous. Use `font-variant-numeric: oldstyle-nums` everywhere except where alignment matters (then use `lining-nums tabular-nums`).

**Cormorant at large sizes** wants slightly negative letter-spacing in the actual headline (the `letterSpacing: 0.005em` above is correct, barely there). At Masthead/uppercase, open the spacing as specified.

**Body line-height:** 1.55 on UI prose, 1.7 in the book editor itself. The book editor is sacred, give it breathing room.

**Reading measure** in the editor: max-width 64ch on mobile, 72ch on desktop. Set `text-align: justify; hyphens: auto;` for proper typeset feel.
~~~
