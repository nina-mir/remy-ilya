---
name: The Printed Edition
description: Order a physical copy of any marked-up edition — bound, typeset in the editorial style, delivered to the reader's door.
effort: large
status: planned
---

The personal reading copy, made physical. A reader who has spent weeks annotating Middlemarch deserves to hold it in their hands. The Printed Edition is the furthest expression of what Ilya is: a workshop that ends at the bindery.

## What it looks like

From the Export broadside, a third option: `AS A BOUND VOLUME`. Below it: `Printed on cream stock. Perfect bound. Ships in ten to fourteen days.` A price (somewhere between $18 and $28 depending on page count) shown in Cormorant at 28px, like a price in a catalogue.

The reader confirms their mailing address in a simple ruled-line form (the same input style as the rest of the app). Payment is handled cleanly (Stripe, minimal UI). Then: `Your edition is being composed. You will receive a dispatch when it ships.`

The printed book itself:
- Cover: the Ilya colophon on cream stock, the book title in large Cormorant below it, the reader's name (if they've set a display name) as `A PERSONAL EDITION OF {TITLE}` beneath that.
- Interior: exactly the PDF export, printed at trade paperback size (6×9 inches), cream paper.
- Spine: title, author, `ILYA` at the foot.
- It arrives looking like something from a small literary press. Because it is.

## Key details

- Integration with a print-on-demand service (Lulu, Blurb, or similar) via their REST API. Ilya generates the print-ready PDF and submits it via the API. The print service handles production and fulfillment.
- The price is computed from the page count (which is known from the PDF generation step) plus a flat markup that covers the Ilya service fee.
- A reader can order multiple copies. Gifting is natural: ship to a different address.
- The Printed Edition is an Ilya Pro feature.
- Order history is tracked in an `orders` table, with status updates polled from the print service.
- A reader who has ordered a physical copy sees a quiet kicker in the library for that edition: `PRINTED · 14 NOV`. The most distinguished mark in the library.

~~~
New table: `orders` — user_book_id, status ('composing' | 'submitted' | 'printing' | 'shipped' | 'delivered'), tracking_number (nullable), external_order_id (the print service's ID), created_at. New method `orderPrintedEdition({ userBookId, shippingAddress, paymentMethodId })`. Payment via Stripe (SDK-managed secret for the API key). Print submission via the print service REST API (also SDK-managed or via encrypted secret).
~~~
