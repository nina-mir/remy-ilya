---
name: Export
description: Download any edition as a print-ready PDF or a clean ePub — in the same editorial typography the reader worked with all along.
effort: medium
status: planned
---

The edition belongs to the reader. Export is the proof of that. A PDF worthy of printing and reading in a chair, or an ePub that carries the editorial intentions into any reading device. Not a generic document dump — an Ilya edition, wherever it goes.

## What it looks like

`EXPORT` in the editor's top strip, in Smallcaps Label. (The MVP marks this as a placeholder; this is where it becomes real.) Tapping it opens a brief broadside with two choices:

```
EXPORT THIS EDITION
─────────────────────────────────────

  AS A DOCUMENT            AS AN EBOOK
  Print-ready PDF.         ePub 3.
  Cormorant Garamond       Styled for any
  and IM Fell English      e-reader, with
  on cream, 6×9 inches.    chapter structure
  Marginalia included      intact. Metadata
  as endnotes.             embedded correctly.

  DOWNLOAD PDF             DOWNLOAD EPUB
```

Both format labels are primary-button style, typographic. Initiating a download shows `composing the edition…` in italic below the buttons. When the file is ready, the browser downloads it automatically.

The PDF uses a cream background (#EDE3D0), Cormorant Garamond for headings, IM Fell English for body. Six by nine inches (standard trade paperback). The first page is a proper title page: the book title, author, and a centered fleuron. Margins sized for reading, with the folio at the outer bottom corner.

The ePub carries the same CSS intentions translated for e-readers: the typefaces are embedded, chapter breaks are correct, the metadata (title, author, language) is properly written to the spine.

## Key details

- Highlights are rendered in the PDF as an ochre underline (exactly as they appear on screen). Marginalia appear as numbered endnotes, one section per chapter, in the same italic IM Fell at 13px.
- Any markups the reader made (deleted paragraphs, added headings) are included — this is their personal edition, not the Gutenberg original.
- Export is an Ilya Pro feature. Readers on the free tier see the `EXPORT` label but are shown a brief note about subscribing when they tap it.
- File generation happens server-side, asynchronously. The broadside polls for completion.
- The generated file is not stored persistently. It is generated fresh on each request and delivered immediately.

~~~
PDF generation: use a headless browser (Puppeteer via SDK, or a PDF generation npm package like `pdfmake` or `@react-pdf/renderer`). Render the markdown as HTML with the full Ilya CSS, then print to PDF. ePub: use `epub-gen` or equivalent. Both run in a background method `exportEdition({ userBookId, format })` that returns a download URL (a short-lived signed URL or a data URI for smaller files).
~~~
