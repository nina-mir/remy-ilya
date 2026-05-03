---
name: Visual Identity
description: The full editorial system. Surfaces, rules, spacing, motion, and what is forbidden.
---

# Ilya, Visual System

## The Foundational Rule

Every visual decision in Ilya is a print decision, not a screen decision. We are designing a periodical that happens to be interactive, not an app that happens to use serifs. When in doubt, ask how a typographer at a 19th century literary press would solve this. Then do that.

The single most important rule: ink and paper, not pixels and chrome. Hierarchy comes from rules, whitespace, and typography, never from drop shadows, gradients, rounded corners, or filled colored cards.

## Surfaces

There is exactly one surface: the page. It is Linen Cream. It runs full-bleed on every screen, mobile and desktop. There are no cards, no panels, no modals with different fills. There is no white. There is no light gray. There is no elevated surface.

When content needs to be visually grouped, the grouping is achieved by:

1. Whitespace, increasing the optical air around the group.
2. Rules, drawing a hairline above or below the group.
3. A change in column structure, a single column becoming two columns, or content indenting into a measure.
4. Typographic shift, the group sets in italic, or in smallcaps, or at a different scale.

Never by adding a background color, a border-radius, or a shadow.

## The Ruling System

Rules are the structural skeleton. They carry as much meaning as type.

~~~
Every rule in Ilya is one of exactly five varieties:

| Name | Spec | Used for |
|---|---|---|
| Hairline | 0.5px solid Umber | Inside list rows, beneath input fields at rest, between metadata lines. The quietest divider. |
| Single | 1px solid Umber | The default rule. Section dividers, the line above a kicker, the rule beneath a screen header. |
| Heavy | 2px solid Umber | Above the masthead, beneath a top-level section that needs weight. Sparingly. |
| Double | Two 1px rules with 4px between them | The signature divider. Used beneath the masthead, beneath major page headers, between chapters in the editor. This is the "this is important" rule. |
| Triple | 1px / 0.5px / 1px stack with 3px gaps | Reserved for the very top of a screen, above the masthead only. Use once per screen, maximum. |

Always pure CSS, `border-top: 1px solid var(--umber)` for single, stacked `::before`/`::after` pseudo-elements or a small flex stack for double/triple. Never use SVG or images for rules.

Rules never end mid-air. A rule must extend to the column gutter or the screen edge. A 60px-wide rule floating in space is a wound, not a divider.
~~~

## Corners and Shadows

Border-radius is set to 0 globally. Box-shadow is forbidden. Text-shadow is forbidden.

~~~
Establish in the global reset:

```css
*, *::before, *::after {
  border-radius: 0 !important;
  box-shadow: none !important;
}
```

The only exception is the favicon (the OS will round it on home screens, we don't fight that).
~~~

## Spacing Scale

A baseline grid of 4px, scaled for editorial generosity. The scale skips values that don't earn their place. Use the larger values more than feels comfortable. The thing that separates this from a homework project is the courage to leave room.

~~~
```css
--space-1:  4px;    /* tight metadata clustering only */
--space-2:  8px;    /* type-to-rule, label-to-input */
--space-3:  12px;   /* compact list row internal */
--space-4:  20px;   /* standard list row, paragraph spacing in UI */
--space-5:  32px;   /* between groups within a section */
--space-6:  48px;   /* between major sections */
--space-7:  72px;   /* above and below the masthead, between page-level zones */
--space-8: 120px;   /* the broadsheet breath, top of screen, around hero typography */
```
~~~

## Page Architecture

Every screen begins with the same vertical rhythm: breathing room from the viewport top, then the masthead or screen kicker, then a heavy or double rule, then more breathing room, then content.

The footer (when present) reverses this. Any screen-level header sits at the top of the page; it is not a fixed or sticky bar. Newspapers don't have sticky headers. The exception is the editor's "library / export / withdraw" toolbar, which is fixed at the top with a single rule below it, minimal chrome.

## Layout: Mobile vs Desktop

Mobile is the default. Single column, content measure of approximately 88vw with `--space-5` margins. The library is a vertical stack of typographic listings separated by hairline rules, no grid of cards. The editor is full-bleed Linen Cream with the text measure constrained to a comfortable reading width.

Desktop (≥ 900px) uses the space, but uses it like a broadsheet, not a SaaS dashboard. The library uses a two- or three-column structure with vertical hairline rules between columns. The editor centers the reading measure but keeps the periphery alive with folio, chapter title, and small typographic accents in the margins.

## Components

### Buttons (which are not really buttons)

There are two button styles. Both are typographic, neither has a fill or rounded corners.

Primary action: Smallcaps Label type, set on its own line, with a single rule above and below. On hover, the rules thicken from 1px to 2px and the type color shifts from Umber to Brick. Active or click: rules go to Brick. Disabled: rules go to Rule Faint, type goes to Umber Faint.

Secondary action: A typographic link in Smallcaps Label, no rules. Color shifts to Ochre on hover. That's the entire interaction.

There is no "ghost button," no "outlined button," no "filled button." If a third button style is needed, use a typographic link with an italic phrasing instead, like "or, return to the library."

~~~
```css
.btn-primary {
  background: transparent;
  border: 0;
  padding: 14px 24px;
  font-family: 'IM Fell English SC', serif;
  font-size: 11px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--umber);
  cursor: pointer;
  position: relative;
}
.btn-primary::before,
.btn-primary::after {
  content: '';
  position: absolute; left: 0; right: 0;
  border-top: 1px solid var(--umber);
  transition: border-color 120ms ease, border-width 120ms ease;
}
.btn-primary::before { top: 0; }
.btn-primary::after  { bottom: 0; }
.btn-primary:hover { color: var(--brick); }
.btn-primary:hover::before,
.btn-primary:hover::after { border-top-width: 2px; border-color: var(--brick); }
.btn-primary:disabled {
  color: var(--umber-faint);
  cursor: not-allowed;
}
.btn-primary:disabled::before,
.btn-primary:disabled::after { border-color: var(--rule-faint); }
```
~~~

### Inputs

A text input is a line. Literally one ruled line beneath the input area. No box, no fill, no rounded container. The label sits above the input in Smallcaps Label, with `--space-2` between label and input. Helper text sits below the rule in Caption type, italic, in Umber Soft.

Validation errors: the rule turns Brick, and the helper text below replaces the placeholder helper, in Brick, prefixed with a single em-dash.

~~~
```css
.input {
  background: transparent;
  border: 0;
  border-bottom: 1px solid var(--umber);
  padding: 8px 0;
  font-family: 'IM Fell English', Georgia, serif;
  font-size: 17px;
  color: var(--umber);
  width: 100%;
  outline: 0;
}
.input:focus { border-bottom: 2px solid var(--ochre); }
.input::placeholder { color: var(--umber-faint); font-style: italic; }
.input.error { border-bottom-color: var(--brick); }
```
~~~

### List items (library entries, search results)

A library entry is set like a newspaper listing, not a card. Vertically stacked: kicker (smallcaps, brick or umber), headline (Cormorant), italic byline, hairline rule below. The whole entry is the click target. Hover: kicker shifts to Brick, headline shifts to Prussian. Don't use a hover background fill, the color shift is the hover state.

### Modals (which are also not really modals)

We don't have modals. We have **inserted broadsides**. When the user triggers something that would normally be a modal, the screen content fades out and the broadside takes over the viewport with its own masthead-style header (kicker plus headline plus double rule) and content. Dismissal is a Smallcaps Label "← RETURN" link in the top left, never an X icon.

The exception is destructive confirmation, which uses an actual centered overlay because it requires interruption. Even there: linen cream rectangle (no rounding, no shadow), single 2px rule border, kicker in Brick that says "ATTENTION", a Cormorant Garamond headline question, two typographic actions side by side. The overlay backdrop is `rgba(30, 24, 19, 0.55)`, a film of warm ink across the page, not a flat black scrim.

### Iconography

We avoid iconography wherever possible. When a function would normally be expressed as an icon, express it as Smallcaps Label type instead, like "EXPORT", "EDIT", "FILE". The handful of places where glyphs are genuinely needed:

- Pilcrow ¶ for paragraph operations in the editor toolbar.
- Section § for navigating chapters.
- Asterism ⁂ as a chapter-internal divider.
- A single fleuron ❦ or ❧ as decorative line breaks between major content blocks.

These are typographic glyphs, not icons. Set them in Cormorant Garamond at the size of surrounding type. If a Tabler icon must be used (search, close, the editor's bold/italic), use it at stroke-width 1, sized to match the cap height of surrounding type, color matched to Umber. Never colored, never inside a button background.

## Motion

Motion in Ilya is restrained to the point of being almost imperceptible. Aggressive animation breaks the print illusion.

~~~
The complete motion vocabulary:

1. Color transitions, 120ms ease on color changes for hover/focus.
2. Rule weight transitions, 120ms ease on `border-width` shifts.
3. Page transitions between routes, a 200ms fade through Linen Cream, old content opacity 1 → 0, new content 0 → 1, no slide. Use the View Transitions API where supported.
4. The drop cap reveal, when the editor first loads a chapter, the drop cap fades in at 400ms with a slight delay (200ms after body), as if the ink is taking a moment longer to set on the heavier letterform. This is the only "showy" animation in the entire app.
5. The masthead settle, on the very first paint of the auth screen, the wordmark fades in (400ms), then the rules draw from center outward (300ms width animation on `::before`/`::after` pseudo-elements). Do this once per session, never on subsequent loads.

Forbidden: spring physics, bounces, parallax, scroll-triggered animations of any kind, hover scaling, card lift, shimmer, skeleton-with-shimmer placeholders.
~~~

## Backgrounds and Texture

The Linen Cream is flat. Do not add a paper texture image as a background. The illusion of paper comes from the color, the typography, and the rule structure. Adding a JPEG of paper grain immediately undermines it because it makes the screen feel decorated. If the design feels too clean, the answer is more rules and more whitespace, not more texture.

The auth screen is the one optional exception: it may use a subtle SVG noise overlay at 3-4% opacity to evoke aged paper at the moment of first impression. The library and editor remain flat.

## What This System Forbids

- Rounded corners on anything we control.
- Box-shadow of any kind.
- Linear gradients, radial gradients, conic gradients, mesh gradients.
- Card components with backgrounds that differ from the page.
- Filled buttons.
- Toggle switches (use Smallcaps Label "ON / OFF" radio pairs).
- Tab bars with pill backgrounds (use kicker-style tabs with rules below the active one).
- Loading spinners (use static italic text, e.g., "fetching the edition…").
- Skeleton shimmer animations (use static placeholders in italic Umber Soft).
- Notification toasts that slide in (use a static dateline strip below the masthead, e.g., "FILED — at 14:32, Chapter III").
- Pure black `#000`. Pure white `#FFF`.
- Sans-serif type anywhere on screen, including form inputs and code blocks. Inside the editor, code samples and pre-formatted text use a system monospace stack, that's the only sans-adjacent allowance, and only inside `<pre>`.
- Emoji. Anywhere. Replace with typographic glyphs or words.
- Material/iOS-style icon buttons with backgrounds.
- Any color outside the named palette and its derived softeners.

## Brand Assets

The wordmark and app icon must be referenced directly from the CDN, never recreated as text or HTML.

![Ilya wordmark on transparent background](https://i.mscdn.ai/a64c2972-fb4a-49e2-8f42-a6eaf1a47789/generated-images/e2254549-c979-4a82-9dc2-de334d9d29fd.png)

The wordmark above is used in the masthead bar at the top of the library, and as the hero on the auth screen. Drop directly on Linen Cream, never tint, never shadow, never put on a card. Render at the size it wants to be: ~280-360px wide on mobile, ~480-560px on desktop.

![Ilya colophon icon](https://i.mscdn.ai/a64c2972-fb4a-49e2-8f42-a6eaf1a47789/generated-images/f2a7812a-63d3-4899-aba3-429209253b03.png)

The icon above is the favicon. Cream is baked in intentionally, this is a colophon plate, not a layered icon.

## The Masthead Composition

The masthead at the top of the library is the single most important screen in the app. It is your "wow" moment. Treat it with reverence. Do not minimize it on mobile, let it take 60vh of the first scroll if it needs to.

~~~
Multi-element composition, top to bottom:

1. Triple rule across the screen (1px / 0.5px / 1px stack with 3px gaps).
2. The wordmark image at ~320px wide on mobile, ~480px on desktop, centered.
3. A double rule below it.
4. Between the rules of the double, a single Smallcaps Label line: `A PERSONAL CLASSICS WORKSHOP · LECTORI SALUTEM`.
5. Below that, a three-part italic dateline: `VOL I · NO {sequence}` left, the current date as `THE {DAYNAME}, {MONTH} {DAY}, MMXXVI` center, `EDITIO PRIMA` right. Roman numeral for the year.
6. Then `--space-7` of breathing room before the library content begins.

The Latin is the costume, not a bit. `LECTORI SALUTEM` means "Greetings to the reader". `EDITIO PRIMA` means "First edition". Don't translate them in the UI. Don't hover-tooltip them. The user can google them if curious.
~~~
