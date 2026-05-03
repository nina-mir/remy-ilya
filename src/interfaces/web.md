---
name: Web Interface
description: Mobile-first editorial web app. Single page application across four primary screens.
---

# Ilya, Web Interface

The web interface is the only interface in v1. It is a single-page React application built with Vite, running fullscreen on both mobile and desktop. Mobile is the default preview mode and the primary design target.

~~~
- Framework: Vite + React + TypeScript (the scaffold default).
- Routing: `wouter` (lightweight, hooks-based, fits the editorial restraint).
- State: Zustand for global state (current user, library cache). SWR for server state where Zustand isn't a fit (the editor's current edition).
- Forms: hand-rolled. The voice and visual specs leave no room for off-the-shelf form components.
- Editor: Tiptap with the official `@tiptap/markdown` extension. Custom toolbar built from scratch using the brand's typographic button style.
- Web manifest: defaultPreviewMode "mobile".

Everything is built mobile-first. Desktop is layered on with media queries (≥ 900px = the broadsheet layout).
~~~

## Routes

| Route | Purpose | Auth |
|---|---|---|
| `/` | The Library. The reader's home. Lists every filed edition. Empty state if nothing filed yet. | Required, redirects to `/enter` if logged out. |
| `/enter` | The auth screen. Email-code flow with the masthead settle animation on first paint. | Public. Redirects to `/` if already logged in. |
| `/file` | The Filing screen. Smart input that accepts URLs, IDs, or search queries. | Required. |
| `/book/:id` | The Editor. Tiptap WYSIWYG with the editorial typography applied to the document body. | Required, ownership verified by getMyEdition. |

~~~
There is no public marketing page, no "/about", no settings screen for v1. The library IS the home. If a logged-out user lands on `/`, they redirect to `/enter`. If a logged-in user lands on `/enter`, they redirect to `/`.

Route transitions use the View Transitions API where supported (Chrome, Edge): a 200ms fade through Linen Cream, no slide. On unsupported browsers (Safari, older Firefox), routes change instantly.
~~~

## The Auth Screen, /enter

The reader's first impression. The masthead settle is the single most important interaction in the app, and it happens here on first paint of the session.

### Layout

Centered single column on mobile (88vw measure with --space-5 horizontal padding, content vertically centered with a touch of upper bias). On desktop, the same centered column at ~520px max-width, but with extra breathing room (--space-8) above the masthead.

### Composition, top to bottom

1. The wordmark image (transparent PNG from CDN), centered, ~280px wide on mobile, ~440px on desktop.
2. A double rule below it.
3. Between the rules of the double, a Smallcaps Label line: `LECTORI · SALUTEM`.
4. --space-7 of breathing room.
5. Cormorant Garamond headline: `Take up the reading.` (44px mobile, 64px desktop).
6. --space-4.
7. Italic IM Fell body: `Ilya is a personal classics workshop. File public domain editions, mark them up at your leisure, and keep your reading copies on a shelf that only you can see.`
8. --space-7.
9. The form, which begins as the email step.

### Email step

A single ruled-line input labeled `YOUR ADDRESS` (Smallcaps Label above the line). Placeholder italic: `e.g. ada.lovelace@post.org`. Below: `SEND THE CODE` primary button (typographic, ruled top and bottom).

On submit, fade through Linen Cream and present the verification step in place. The headline and body text update; the email field is replaced by the six-digit boxes.

### Verification step

The headline becomes `Six characters.` The body becomes `Enter them in the order they arrived.` Below: a row of six [individual digit boxes]{Each box is ~40px wide x ~52px tall on mobile, ~48 x 64 on desktop. No box border, only a single 1px Umber rule along the bottom (the input rule pattern). Number-only input, maxlength 1. Auto-advance focus to the next on input. Backspace on an empty box returns focus to the previous box. Paste of a 6-character string fills all boxes and submits.}, separated by --space-2 gaps, centered.

Below the boxes: an italic IM Fell line `request another dispatch` that is disabled (Umber Faint) for the first 30 seconds, then becomes a clickable Ochre link.

On successful verification: fade through Linen Cream into the library. No "success" message, success is silent.

On failure (invalid code): the rules under each digit box turn Brick, and a single line below in Brick reads `— those characters do not match. Try again.` The rules return to Umber on next input.

### Masthead settle animation

This animation runs once per session, on the very first paint of `/enter`. The wordmark fades in over 400ms. Then the rules above and below the kicker `LECTORI · SALUTEM` draw outward from center over 300ms (CSS transition on width from 0 to 100%, with `::before` and `::after` pseudo-elements anchored to the center). The headline and body fade in over 400ms with a 200ms stagger between them.

~~~
Implementation: gate the animation on a session-storage flag (`ilya:masthead-settled`). If set, skip the animation entirely on subsequent visits within the same browser session.

```tsx
useEffect(() => {
  if (!sessionStorage.getItem('ilya:masthead-settled')) {
    // run animation
    sessionStorage.setItem('ilya:masthead-settled', '1');
  }
}, []);
```
~~~

### After-verification flow

After `auth.verifyEmailCode` resolves, call `signUpReader()` once (idempotent, fills in defaults if needed). Then navigate to `/`.

## The Library, /

The reader's home. Where they spend most of their time outside of reading.

### The Masthead

The library opens with the full masthead composition described in the visual identity spec. To reiterate:

1. Triple rule across the top.
2. The wordmark image, centered (~320px mobile, ~480px desktop).
3. A double rule below.
4. Between the rules of the double: `A PERSONAL CLASSICS WORKSHOP · LECTORI SALUTEM` in Smallcaps Label.
5. A three-part italic dateline: `VOL I · NO {sequence}` left, the current date as `THE {DAYNAME}, {MONTH} {DAY}, MMXXVI` center, `EDITIO PRIMA` right. On mobile, this dateline stacks into three centered lines.
6. --space-7 of breathing room before the library content.

~~~
The "sequence" number for the masthead dateline is computed client-side as the number of days since the reader joined plus one (so the very first day reading is "NO I"). Roman numerals; cap at NO MMM (3000) and just keep using that if anyone reads for >8 years. The current date should respect the reader's locale for day-name and month, but format the day in numerals (`THE TUESDAY, NOVEMBER 12, MMXXVI`).

Source: derive the sequence from `auth.currentUser.createdAt` (or `joined_at` if available on the user row).
~~~

### Mobile dateline behaviour

The dateline beneath the wordmark reads `THE TUESDAY, NOVEMBER 12, MMXXVI · The reader's private library, set in linen and umber.` On desktop the date and italic byline read as a single line separated by a middot. Below 600px viewport width the middot is hidden and the byline drops to its own line so neither half crowds against the viewport edge.

~~~
Three spans on the dateline: `.library-dateline-date`, `.library-dateline-sep` (the literal middot character, hidden on mobile via `display: none`), and `.library-dateline-byline` (the italic phrase). Below 600px the date and byline both go `display: block` and the byline gets a small top margin to set them apart.
~~~

### The Library Content

If the reader has filed at least one edition: a vertical list of typographic listings, each one rendered like a newspaper article preview:

```
┌─────────────────────────────────┐
│ [FILED · 12 NOV]                │ ← kicker, ochre or brick if pending
│                                 │
│ Crime and Punishment            │ ← Cormorant Headline 28
│ by Fyodor Dostoevsky            │ ← italic byline 15
│                                 │
│ last marked up — three days ago │ ← caption italic faint
├─────────────────────────────────┤ ← hairline rule between entries
```

The entire entry is the click target, navigating to `/book/:id` for that edition. Hover (desktop only): kicker shifts to Brick, headline shifts to Prussian, no background change. Mobile tap: brief 80ms color flash on the headline as touch feedback, then navigate.

### Empty state
If `listMyLibrary` returns an empty array, render the empty state:

- An ornament glyph (`※`) at the top in Umber Faint, font-size 36px
- Headline (italic Cormorant Garamond, clamp 32-44px): `An empty shelf.`
- Body (italic IM Fell English, 17px, Umber Soft): `File a public-domain edition to begin.`
- A short centred rule (32px wide, 1px Umber Faint), --space-4 above and --space-3 below
- A three-line italic teaching block in IM Fell, 16px, Umber Soft, centred and unbulleted, naming the smart input's three modes:
  - `Search for any title or author`
  - `Paste a Project Gutenberg link`
  - `Or type a Gutenberg ebook number`
- CTA primary button: `FILE THE FIRST EDITION` linking to /file

The teaching block is not a tutorial — it's a single quiet glance at what the smart input on /file accepts. Reaches a reader who arrived empty-shelf via withdrawal and may not remember every input mode the app supports.

~~~
The ornament + headline + body + rule + modes + CTA stack lives inside `.library-empty`. The teaching list uses `list-style: none`, `padding: 0`, centered text, and `font-size: 16px` so each line is comfortably readable rather than caption-tier. See `LibraryPage.css` for the exact rules.
~~~

### Top utility strip
Just below the masthead's breathing room, a minimal strip:

- Left: Smallcaps Label `THE LIBRARY` (the current section, inactive style)
- Right: a `＋ FILE A NEW EDITION` link in Smallcaps Label that routes to /file. The strip does NOT carry a `WITHDRAW` action — withdrawal is per-row (see below) and per-edition (in the editor and Chapter Navigation drawer); withdrawing from the chrome of the library page would be ambiguous about which book is being removed.

Below the strip: a heavy Umber rule running edge-to-edge, then the listings.

Each ready library row carries a `WITHDRAW` affordance pinned to the row's right edge, in 10px Smallcaps Label (Umber Faint). Desktop: hidden by default and revealed on row hover so a row at rest reads cleanly with just title + byline + kicker. Mobile: visible-but-dimmed at all times (no hover state on touch devices), at 9px. Pending and failed rows hide the affordance entirely. Tapping `stopPropagation`s the row's onClick (which would otherwise open the editor) and instead opens the shared `WithdrawBroadside` modal at page level.

~~~
On mobile, the utility strip should sit on a single line if it fits, with type at 11px tracked at 0.16em. If it doesn't fit cleanly, drop the separator and accept some looser spacing. Don't break across two lines on mobile.

The per-row `WITHDRAW` is positioned absolutely (`top: var(--space-4); right: 0`) against the row's relative-positioned container so it doesn't disturb the row's grid flow when it appears on hover. Opacity transitions handle the appearance, not display: none / display: block (which would jump-shift the layout).

The `WithdrawBroadside` confirmation modal is a shared component (`dist/interfaces/web/src/components/WithdrawBroadside.tsx`) used identically by the editor and the library row. Confirming calls `withdrawMyEdition`, clears the auto-resume position from `localStorage` (`ilya:read-position:v1:{id}`), and refreshes the library; cancelling closes the modal.
~~~

### Loading state

While `listMyLibrary` is in flight on first load: italic IM Fell text below the masthead, in Umber Soft: `gathering the shelf…` Centered, --space-6 of vertical room. No spinner, no skeleton. After the data resolves, fade-in the listings.

## The Filing Screen, /file

A focused screen for bringing a new edition into the library. Keeps the masthead minimal so the input has the spotlight.

### Layout

1. A reduced top strip: `← THE LIBRARY` link (Smallcaps Label, Umber, hover Brick) on the left. Single rule below.
2. --space-7.
3. Screen kicker (Ochre, smallcaps): `FILE A NEW EDITION`
4. --space-3.
5. Cormorant headline: `What would you like to read?` (32px mobile, 44px desktop).
6. --space-7.
7. The smart input, full-width, with its label `BY ADDRESS, TITLE, AUTHOR, OR ID` above it.
8. Below the input rule: italic helper text, Umber Soft, `e.g. Middlemarch · George Eliot · 145 · gutenberg.org/ebooks/145`.
9. Either:
    - The action area (URL/ID detected): a primary button `FILE THIS EDITION` and, in italic faint Caption type below, the canonical name of what will be fetched (e.g., "filing Project Gutenberg ebook 145").
    - The search results area (free-text query): the card-catalog list described below.

### Smart input behavior

As the reader types, classify the input client-side:

- Pure digits (1-7) → ID mode.
- Contains `gutenberg.org` or `pglaf.org` AND has an extractable numeric path segment → URL mode.
- Anything else (including empty) → query mode.

In ID or URL mode: hide the search results, show the action button.

In query mode: debounce 300ms, then call `searchBooks({ query })` and render results below. While the request is in flight, render `consulting the catalogue…` italic in place of results. If results are empty: `— nothing in the catalogue matches that. Try a title, an author's surname, or the address of the work on Project Gutenberg.` in Umber Soft italic.

### Search results, the card catalog

A vertical list of typographic listings, similar to the library but tighter:

```
[ENGLISH]                       ← kicker, ochre, smallcaps, language code
Pride and Prejudice             ← Cormorant Headline 28
by Jane Austen                  ← italic byline 15
GUTENBERG ID 1342               ← Smallcaps Label, Umber Faint
─────────────────────────────── ← hairline rule
```

Tap a result → call `fileEdition({ gutenbergId })`, which returns immediately with the new user_books row ID, then navigate to `/book/:id` for that row. The editor's loading state takes over from there.

### Importing state on /file

If the reader hasn't navigated away yet (the `fileEdition` call is fast, but the page navigation might not be instant), render an inline `filing the edition…` message and then auto-navigate as soon as the new ID returns.

## The Editor, /book/:id

The room where the reader actually reads and marks up. The longest-dwell-time screen in the app.

### Layout
Mobile and desktop both use a single centred reading column. The chrome is minimal, the typography does the work.

1. Top chrome (sticky, 1px Umber Faint rule below). The chrome is a 3-column grid on desktop (left cluster | save indicator | withdraw) that collapses to 2 columns on mobile (the WITHDRAW column hides):
    - **Left cluster**:
        - `← THE LIBRARY` in Smallcaps Label — the back link. The text portion (`THE LIBRARY`) hides below 600px viewport width and only the arrow remains, keeping the chrome compact on phones.
        - `CONTENTS` in Smallcaps Label, separated from the back link by a small middot. Opens the Chapter Navigation drawer (see below). Hidden when the document has no detected headings (e.g. a freshly filed edition the pipeline couldn't structure, or while the import pipeline is still running).
    - **Centre**: the save indicator. When changes are pending: `IN SETTING` in Brick. When all changes are saved: `FILED — at HH:MM` in Ochre fading to Umber Faint after the save lands. Initial load: nothing displayed until the reader makes their first edit.
    - **Right (desktop only)**: `WITHDRAW` in Smallcaps Label, Umber Faint. Hidden below 600px because the canonical mobile place for withdraw is the Chapter Navigation drawer's footer (see below). Disabled when the edition isn't yet `ready`.
2. --space-6 below the strip.
3. The book title (Cormorant Display, 44px mobile, 56px desktop) and italic byline (`by {author}`) below it.
4. --space-7.
5. The editable document body, max-width 64ch on mobile, 72ch on desktop, centred.

~~~
The save state shows nothing on initial load until the user types — a `dirtyRef` flips on one tick after `setContent` settles to suppress a save-fire on the initial content load. Auto-save debounces 2000ms after each edit. The frontend also tracks position-in-document for auto-resume; see the auto-resume subsection later in this file.

WITHDRAW exists in three places now: desktop chrome (this section), Chapter Navigation drawer footer (see below), and per-row on the library page (see The Library, / > Top utility strip). All three open the same `WithdrawBroadside` confirmation modal.
~~~

### Chapter Navigation drawer

Tapping `CONTENTS` in the chrome opens a drawer that slides in from the right edge over the editor.

- **Layout**: 360px-wide panel on desktop, full-screen sheet on mobile. Linen Cream surface, 1px Umber border on the left edge (desktop only — borderless on mobile to give the sheet a clean fullscreen feel). Slides in with a 240ms ease translateX from the right.
- **Header**: a `CONTENTS` Smallcaps Label on the left, an `× CLOSE` Smallcaps Label on the right (Umber Faint, hover Brick). A 1px Umber rule below.
- **List**: every H1/H2/H3/H4 in the rendered document, indented by depth. H2 chapters render in IM Fell English SC small-caps (13px, letter-spacing 0.12em, uppercase). H3 subsections appear indented in italic IM Fell (14px, Umber Soft). H4 indents one further. Hairline rules between rows.
- **Tapping a row**: closes the drawer with the slide-out animation, then smooth-scrolls the page to the matching heading. The reader lands cleanly with the heading near the top of the viewport (the chapter heading's `scroll-margin-top: 80px` keeps it clear of the sticky chrome).
- **Footer**: a single tertiary action, `Withdraw this edition…` in italic IM Fell (14px, Umber Soft, centred), separated by a hairline rule above. Tapping closes the drawer and opens the WithdrawBroadside.
- **Dismissal**: tapping a row, the backdrop, the `× CLOSE` link, or pressing Esc all dismiss. Body scroll is locked while the drawer is open.

~~~
The drawer lives entirely outside the editor's `contenteditable` surface, so click handling is normal — there is no ProseMirror or contenteditable interference. Headings are walked live from the rendered DOM via a MutationObserver (debounced 50ms) on the editor root and published to React state as `HeadingEntry { id, domIndex, depth, text }`. The drawer renders from this state.

Clicks on drawer rows resolve the live element via a fresh `querySelectorAll('h1, h2, h3, h4')` indexed by the entry's `domIndex` rather than `document.getElementById`. ProseMirror manages the editor's DOM and ID attributes set from outside its schema have proven fragile (sometimes reverted, sometimes simply not findable via `getElementById` even when present). The `domIndex` lookup is robust regardless of what ProseMirror does to ids; a text-match fallback handles the rare case where the document was edited between drawer-open and drawer-click.

Auto-resume's scroll-to-heading optimisation still tries to use ids, but that's just a hint — if the id isn't findable, auto-resume falls back to scrollY.
~~~

### Auto-resume reading position

The editor remembers where the reader was in every edition they've opened, and brings them back there when they return. No UI affordance — the reader simply lands at the right spot, smoothly.

Position is captured as the topmost-visible heading id (preferred) plus the raw scrollY (fallback, used when no heading is in view above the reader). Saved to `localStorage` per edition (`ilya:read-position:v1:{id}`), per device. Per-device, not synced across devices yet — promoting this to backend storage is a follow-up that lines up naturally with future bookmarks.

~~~
Lifecycle:
  1. Wait for the editor + content + slug-walk to settle.
  2. Read saved position; scroll instantly (no smooth) so the reader lands at the right spot rather than watching the page slide past hundreds of paragraphs. The restore is gated by a `hasResumedRef` flag so it's a one-shot per id and polling-driven re-renders don't re-snap the reader.
  3. After the initial scroll, start saving position on scroll-pause (debounced 800ms), on `pagehide`, and on visibility-change-to-hidden (the latter two cover mobile tab-switching where `beforeunload` is unreliable).

Unmount flush quirk: the cleanup writes the in-mount cached position rather than reading `window.scrollY` at unmount time, because by then the route has changed and the document is shorter — the live scrollY is clamped to a small number unrelated to where the reader actually was. The cache is updated synchronously on every scroll event so it's always current.

Withdrawal clears the saved position via `localStorage.removeItem(...)` in both the editor's withdraw flow and the library row's withdraw flow, so we don't leave orphan entries when a book is removed.
~~~

### Document body styling
The Tiptap editor's content area has the editorial typography applied directly via CSS:

- Body paragraphs: IM Fell English, 18px, line-height 1.6, color Umber, text-align justify with `hyphens: auto`. On screens narrower than 480px, paragraphs left-rag rather than justify (justification with this many short measures produces ugly rivers of white space).
- H1 (book title, but the editor body shouldn't have H1, it's outside the document): used in practice for occasional all-caps section titles emitted by the import pipeline. Cormorant Garamond italic, 32px / 1.15, centered.
- H2 (chapter headings): the editorial broadside treatment — IM Fell English SC small-caps, 22px, letter-spacing 0.18em, uppercase, centered, with --space-6 above and --space-4 below, and a 32px wide centered short rule beneath each heading. Each heading carries [scroll-margin-top]{`scroll-margin-top: 80px` so smooth-scroll-into-view from a TOC click leaves the heading clear of the editor's sticky top chrome.} so anchor jumps land cleanly.
- The first paragraph after an H1 or H2 gets a [drop cap]{`::first-letter` styled to Cormorant 600, 4.4em / 0.85, color Umber, float left with 10px right padding and ~8px top padding to drop ~4 lines into the paragraph. No smallcaps treatment on the words after the dropped letter — the import pipeline produces a much wider variety of opening shapes than a uniform smallcaps lead would survive.}.
- H3 (section headings within chapters): Cormorant Garamond italic, 20px / 500, --space-5 above, --space-2 below, centered. Used for footnote framing (`### Notes`) and any internal subdivision the reader adds while editing.
- Blockquote: indented --space-4 from left, vertical Hairline rule at left edge (1px Umber Faint), italic IM Fell, color Umber Soft.
- Bullet lists: list-style none, max-width 520px, centered. Each item centered, IM Fell 16px. This styling is shared with the import pipeline's TOC output (`## Contents` followed by a UL of anchor links), so an imported table of contents reads as a clean editorial contents page.
- Inline code: monospace stack (`'IM Fell English', monospace` to keep the texture even where a true mono falls back), 14px, Umber on a subtle Linen-Deep tint background, 1px / 4px padding.
- Links: Prussian color, single Hairline underline at rest. There is intentionally NO in-editor anchor-link navigation — the import pipeline emits the `## Contents` block as plain-text chapter labels (no `[label](#slug)` wrappers) because inline link clickability inside ProseMirror's contenteditable surface proved fragile across hosts. Chapter navigation is the Chapter Navigation drawer's job; see the dedicated subsection above. Inside list items the link styling still uses a centered Umber color with a transparent underline that only appears on hover, since the imported Contents block renders as a UL of plain entries and shouldn't read as link-soup.
- Strong: weight 600 (slightly heavier), color Umber.
- Emphasis: italic.
- Horizontal rule (`<hr>`): rendered as a centered three-dot ornament `· · ·` in Cormorant 26px, letter-spacing 0.6em, Umber Soft. The rule sits between chapters (the import pipeline emits `---` between consecutive chapter headings, and around footnote sections). Vertical rhythm: --space-7 above, then 0.6em below the dots themselves, with a tightened margin when the next element is an H2 so the heading's own top margin doesn't double-stack the gap.

~~~
The document body must not show a focus ring or selection background that breaks the print feel. Use the brand selection style (Ochre background, Linen text). Caret color: Ochre (the selection color carries through to the caret).

Tiptap setup notes:
- Use StarterKit with no overrides; the horizontal-rule extension is intentionally enabled because the import pipeline relies on it for chapter break ornaments. The CSS above transforms the default `<hr>` into the three-dot ornament without requiring a custom node.
- Add `@tiptap/markdown` as the persistence layer. Markdown is round-tripped through `editor.storage.markdown.manager.serialize(editor.getJSON())` on save and `editor.commands.setContent(md, { contentType: 'markdown', emitUpdate: false })` on initial load.
- Add `@tiptap/extension-link` (configured `openOnClick: false, autolink: true`) and `@tiptap/extension-placeholder`.
- Track a "dirty" flag: set false initially, set true one tick after the initial setContent completes. This prevents auto-save from firing during initial content load.
- Auto-save: debounce setMyEdition by 2000ms after the most recent edit. Show the IN SETTING / FILED kicker as described.
- After every transaction, walk the rendered headings (`h1, h2, h3, h4`) and assign deterministic ids computed by the shared `computeSlug` helper (`dist/interfaces/web/src/util/slug.ts`). Collisions get numeric suffixes (`-2`, `-3`, ...). Click handler on the editor root intercepts `#`-prefixed anchor clicks and calls `scrollIntoView({ behavior: 'smooth', block: 'start' })` on the matching id.
~~~

### Floating toolbar

When the reader selects text, a small floating toolbar appears just above the selection. It contains:

- B (bold), styled as IM Fell English bold "B"
- I (italic), styled as IM Fell italic "I"
- ¶ (heading toggle, cycles through Body / H2 / H3)
- 🔗 link button: shows a single ruled-line input, type a URL and Enter to apply

The toolbar itself has no background fill (transparent), no shadow, no rounded corners. It is a row of typographic glyphs separated by Hairline vertical rules, rendered in Cormorant or IM Fell as appropriate. On hover, the active glyph color shifts to Brick.

If the toolbar is too cramped on mobile, use a fixed bottom-of-viewport strip instead, full-width with single rule above. Same styling.

### In Setting / Loading state

If the user_books row's `status` is not yet `ready` when the editor loads (the import is still in progress), show:

- The book title and byline at the top (these are populated early during import).
- In place of the document: italic IM Fell text in Umber Soft, centered, the appropriate progress message: `fetching the edition…`, `setting type…`, `filing…`. Auto-poll `getMyEdition` every 1.5s until status flips to `ready`, then re-render with the document content.

If status flips to `failed`: replace the progress text with the appropriate error copy from voice (`— that address does not lead to a known edition`, etc.) plus a `← RETURN TO THE LIBRARY` link.

### Withdraw confirmation broadside

Tapping `WITHDRAW` in the top strip opens a centered confirmation overlay (the only modal pattern in the app):

- Backdrop: rgba(30, 24, 19, 0.55), warm ink film over the page (NOT black).
- Centered linen rectangle, --space-6 padding, 2px Umber border, NO rounded corners.
- Kicker (Brick): `ATTENTION`
- Headline (Cormorant 28): `Withdraw this edition from the library?`
- Body (italic IM Fell): `The edition and any markings you've set will be removed. This cannot be undone.`
- --space-5
- Two actions side by side: `KEEP IT` (umber rules, default) and `WITHDRAW` (brick rules, destructive). KEEP IT focused by default; Esc dismisses.

On confirm: call `withdrawMyEdition({ id })`, fade through linen, navigate to `/`.

## State Management

Zustand store with shape:

```ts
type AppStore = {
  user: AppUser | null;
  library: UserBook[] | null;
  setUser(u: AppUser | null): void;
  setLibrary(l: UserBook[] | null): void;
  refreshLibrary(): Promise<void>;  // calls listMyLibrary
};
```

The store is hydrated on app boot:

1. Subscribe to `auth.onAuthStateChanged` to keep `user` synced.
2. When `user` becomes non-null, call `refreshLibrary()`.
3. When `user` becomes null, clear `library`.

Editor uses SWR for `getMyEdition({ id })` keyed by route param, with revalidate-on-focus disabled (we don't want to clobber unsaved edits).

For the in-progress polling on /book/:id, use a simple `setInterval` inside an effect, cleared on unmount, that re-fetches getMyEdition until status becomes `ready` or `failed`.

~~~
For the import progress visible in the library list (the IN SETTING entries), poll `listMyLibrary` every 3 seconds while any row in the library has status !== 'ready' && status !== 'failed'. Stop polling once everything is settled.
~~~

## Layout Stability

Layout shift is unacceptable. Rules and ruled-line inputs are particularly sensitive because a 1px shift is visible.

- Reserve `min-height` on the masthead, library list rows (96px each), editor body (60vh).
- Buttons that change label between states (e.g., `SEND THE CODE` → `SENDING…`) keep a fixed `min-width` and the label is replaced by italic text in the same width.
- Auto-save kicker fades in/out without changing layout (use opacity, not display).
- Search results render with their hairline rules immediately even when results are still loading (the rule layer is independent of the result content).

## Mobile Considerations

- The masthead on `/` should NOT be minimized just because we're on mobile. Let it take 50-60vh of the first scroll. The reader scrolls down to see the library. This is intentional, like opening a periodical.
- The smart input on `/file` and the editor on `/book/:id` are the screens where mobile efficiency matters more. Keep them tight, get to the work fast.
- Form inputs: `font-size: 16px` minimum on mobile to prevent iOS zoom-on-focus.
- Tap targets: 44px minimum on all interactive elements. The typographic buttons satisfy this with their padding.
- Set viewport meta: `width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no` to keep the app feeling like an app, not a webpage.

## The Colophon

A small `COLOPHON` link — the maker's notice — lives in two places:

- **Library page footer**: alongside `SIGN OUT`, separated by a small middot. 12px Smallcaps Label, Umber Faint, hover Brick. For signed-in readers.
- **Entry page**: pinned at the bottom centre of the viewport (`position: fixed`), so unauthenticated visitors can reach it before signing in. 12px Smallcaps Label, Umber Faint. iOS safe-area inset (`env(safe-area-inset-bottom)`) keeps it clear of the home indicator on phones.

Tapping `COLOPHON` from either place opens a small broadside (the same `broadside-overlay` infrastructure used by the WithdrawBroadside) titled `A NOTE ON THE TYPE`. Inside: the wordmark in italic Cormorant, an italic body line (`A personal classics workshop. Designed and built by Nina Mir.`), then a centred list of three links — published pieces, source code, correspondence — each with a quiet italic explanatory label beneath.

~~~
The COLOPHON link is shared between routes via a single component, `dist/interfaces/web/src/components/ColophonLink.tsx`, with two visual variants: `inline` (the library footer flow) and `pinned` (the entry-page fixed position). The broadside content is identical between variants.

Links open in `target="_blank"` with `rel="noopener noreferrer"`. The mailto link opens the user's mail client.
~~~


## Quality Bar Reminder

- No border-radius anywhere we control.
- No box-shadow anywhere.
- No gradients.
- No icons inside button backgrounds.
- No skeleton shimmer. Static italic placeholders only.
- No spinners. Static italic loading text.
- No emoji.
- Layout-stable.
- Polished error/empty/loading states in editorial voice.
