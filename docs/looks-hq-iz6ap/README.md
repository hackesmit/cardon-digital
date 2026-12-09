# Demos: two visual directions (hq-iz6ap.1)

Daniel, 2026-11-03: the demos feel flat and bloated. This folder holds the
audit, the two directions and their screenshots.

## Decision (Daniel, 2026-11-05, request r-70420f41)

B, Alive, everywhere: the /demos page, the Enkanto demo and the real Enkanto
mesero screens. A is removed from both repos. Three fixes shipped with it:

1. Phone floor: the dot grid read as a bumpy texture on a phone. It now draws
   only at 700px and wider; under that the floor is a plain gradient.
2. Clipped labels: each zone label sits on the topmost table of its zone, and
   the Salon tables touch the top of the map, so "SALON" sat on the border
   line and the rounded corner and read as cut, worst in dark mode. The map
   now has a transparent top band one label tall, so every label is inside
   the floor. The border line moved to an outline, which follows the outer
   edge (an inset shadow would draw a line under the band).
3. Dark mode: checked at 390, 768 and 1440 in light and dark. A browser
   check measured every table name and zone label: none clipped, none
   outside the map, none over a table.

How it ships: /demos always writes data-look="b" (the ?look query is gone);
Enkanto's index.html writes data-look="b" on its html tag. Removing that
attribute gives the old look back. Shipped screenshots: the files named
`*-shipped-*` in this folder.

Not changed here: on a phone the floating "Preguntale al sistema" button in
the Enkanto demo covers the third Barra table. It did that before this bead.

## Where to see them

- /demos page: always look B now. Code: the LOOK B block at the end of
  `app/[locale]/demos/demos.css`. (The preview used `?look=a|b`, now removed.)
- Enkanto screens (demo app and the real system share this CSS): branch
  `enkanto-system-106a-hq-iz6ap-1-looks` in rigs/enkanto-system, rules under
  `html[data-look="b"]` at the end of css/styles.css, css/rest-mesero.css
  and css/demo.css; index.html writes the attribute. Guard:
  tests/direcciones-look.test.mjs.
- Screenshots in this folder: the mesero screen in demo and real mode, phone
  and desktop, before and in both directions.

## Audit: what made the current version flat or bloated

Density
- /demos is about 4000px tall at 1440 for four screens: one wide card per row,
  each with two labelled lines, then a close section and the diagnostic.
- The Enkanto mesero screen shows six lines of chrome (sync chip, heading,
  subtitle, helper line, legend, filter) before the first table.
- On a phone the demo notice is a two-line monospace pill in the header.

Depth
- /demos: every card is the same box, the same plate and the same shadow, so
  the eye has no reason to move down the page.
- Enkanto: the floor map is a bordered empty box; the tables are flat fills
  with a 2px border, and "my table" is marked by a border that eats the label.

Hierarchy
- /demos: two uppercase labels per card (HOY, EN EL SISTEMA) weigh the same as
  the text they label.
- Enkanto: the view title, "Salon" and "Mis mesas" are three headings in a row
  at similar weight.

Motion
- /demos has one hover move and nothing that says the system is live.
- Enkanto has no press feedback on a POS used by touch, and nothing marks the
  table waiting for its bill from across the room.

Brand (for Daniel, not changed here)
- The site is wine and brass (Tinto y Laton); the demo skin is Cardon green.
  The page that sends a visitor to the demo and the demo do not match.
- The demo runs on system-ui; Zilla Slab and Onest are not shipped to it.

## The two directions

A, Tight (Linear): two screens to a row on /demos (the page drops to about
3150px), a window bar per screen, before and after as one line each with a
dot, the open button as a text link. On Enkanto: smaller title, hairline
borders with an inner highlight, 8px legend dots, my table marked by a ring
outside the shape, a 120ms press scale. No color or state fill changes.

B, Alive (Stripe): each card wears its module's hue as a soft glow behind a
window with a breathing live dot; the screen tilts a few degrees and settles
on hover; the "on the system" line is a tinted step. On Enkanto: a dotted
floor on the map, tables with a top light and a tinted drop shadow, a glass
header, bigger table names and prices in "Mis mesas", and the table that
asked for the bill pulses so a waiter sees it from across the room.

Both: every movement stops under prefers-reduced-motion; touch targets stay
at --toque (48px); state fills and their measured contrast do not change.
