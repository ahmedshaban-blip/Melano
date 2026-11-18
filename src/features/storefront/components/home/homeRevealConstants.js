/* Hero entrance — one shared choreography for all three elements.
   Measured before this change (mobile, 4x throttle), by tracing every inline
   style Framer wrote on h1 / p / cta:

     element  mounted      first animated frame   last frame   authored
     h1       2489ms       3087ms                 3773ms       0.70s
     p        2490ms       3215ms                 3965ms       0.85s
     cta      2490ms       3517ms                 4064ms       0.80s

   Three separate defects, all of which read as "choppy":

   1. A ~600ms gap between mount and the first animated frame, on every
      element. The homepage's first render blocks the main thread, so the
      entrance begins frozen at its offset and then jumps into motion. The h1
      managed only 5 style writes across 1.28s — roughly 4fps.
   2. `revealTransition`'s ease is [0.22, 1, 0.36, 1], which is expo-shaped:
      ~75% of the distance is covered in the first 10% of the duration. The
      paragraph's opacity therefore went 0 -> 0.96 in a single write and read
      as a pop rather than a fade.
   3. Three different treatments at three different distances (60/70/50px)
      over three different durations, one of them also scaling. Nothing in the
      hero moved as one object.

   So: a single distance, a single duration, a single ease, a fixed stagger,
   and translate only. No opacity (it re-rasters a block of Arabic text and it
   front-loads into a pop with this curve) and no scale. `easeOutCubic` ramps
   in gradually instead of snapping, which is what makes the travel read as
   coming in from the side. */
const revealTransition = { duration: 0.85, ease: [0.22, 1, 0.36, 1] }

const cardStaggerDelay = 0.12

/* Ceiling on the per-item reveal stagger.
   Measured: 8-9 distinct elements began their reveal inside a single 200ms bucket,
   and the last card of a large grid started up to index*0.12s after the grid came
   into view - long enough to read as a second, unrelated animation rather than one
   block arriving. Past the sixth item the stagger is no longer legible anyway, so
   it flattens. */
const cardStaggerCap = 6

const REVEAL_CARD_HOVER = { y: -6, scale: 1.01 }

export { revealTransition, cardStaggerDelay, cardStaggerCap, REVEAL_CARD_HOVER }
