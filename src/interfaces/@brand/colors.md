---
name: Colors
type: design/color
description: The five named colors of the editorial palette. Northern European oil painting in five clean voices.
---

```colors
Linen Cream:
  value: "#EDE3D0"
  description: The page itself. The aged ground that everything sits on. This is the color of paper that has been read by generations, not white, not beige, not pink. Used as the dominant background across every screen. There is no other surface color. Do not introduce white, do not introduce light gray. If a section needs to feel elevated or set apart, use a thicker rule, not a different fill.

Umber Ink:
  value: "#1E1813"
  description: The ink. A warm near-black with brown and umber undertones, never pure black. Used for all body text, all headlines, all ruling lines, and all primary marks. Pure black is forbidden because it reads as digital and breaks the hand-printed illusion. When a softer ink is needed for secondary text, derive it as a mix of Umber Ink with Linen Cream rather than introducing a neutral gray.

Prussian:
  value: "#1D3557"
  description: The authoritative accent. Deep, slightly desaturated, the color of historical Prussian printing ink and 18th-century engravings. Reserved for hyperlinks, the masthead vignette, the active state of navigation when the kicker color isn't the right register, and any single decorative woodcut or rule that needs to be quietly distinguished. Used sparingly. Prussian is the voice of authority, not enthusiasm.

Burnt Ochre:
  value: "#B07229"
  description: The warmth. Burnt sienna meets aged gilt. Used for editorial flourishes that carry hierarchy without alarm, drop caps at chapter openings, decorative fleurons and printer's flowers, the underline that appears beneath a focused input, the rule that distinguishes the currently-open book in the library. Ochre is the color of attention, not action. Never used for buttons or destructive states.

Brick:
  value: "#8C2E1E"
  description: The restrained alarm. A deep oxidized brick red, the color of old wax seals and Victorian binding cloth. Reserved exclusively for kickers (the small all-caps labels above headlines), the active or unsaved state of the editor when changes are pending, and error messages. Never used as a button fill, never used for decoration. When Brick appears, it means something is happening or something requires attention.
```

## Derived Tokens

The five named brand colors above are the only colors that exist. Implementation derives the following softer tones from Umber Ink mixed with Linen Cream, so the relationships stay perceptually consistent.

~~~
CSS variables to set on :root in the global stylesheet. Use `color-mix(in oklch, ...)` so the relationships stay perceptually consistent across browsers.

```css
:root {
  --linen:        #EDE3D0;
  --linen-deep:   color-mix(in oklch, #EDE3D0 88%, #1E1813);
  --umber:        #1E1813;
  --umber-soft:   color-mix(in oklch, #1E1813 70%, #EDE3D0);
  --umber-faint:  color-mix(in oklch, #1E1813 35%, #EDE3D0);
  --rule:         #1E1813;
  --rule-faint:   color-mix(in oklch, #1E1813 22%, #EDE3D0);
  --prussian:     #1D3557;
  --ochre:        #B07229;
  --brick:        #8C2E1E;
}
```

Selection color: `::selection { background: #B07229; color: #EDE3D0; }` so selecting text in the editor feels like dragging a wax pencil over a passage.

Gradients of any kind are forbidden. Linear, radial, conic, mesh: none of them appear in this app.
~~~
