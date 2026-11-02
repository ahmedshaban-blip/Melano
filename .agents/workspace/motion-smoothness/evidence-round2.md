# Evidence Pack — hero entrance jank (round 2)

The user reports that AFTER the first fix round, `.home-hero__content` is STILL the only element
that drops frames on a real phone (tested at http://192.168.4.12:5173/, a LAN dev server).

## Measured computed styles at viewport 381x741, dpr 1.125 (mobile-ish)

### .home-hero__content
- position: absolute; top: 0; left: 20px; right: 20px
- width: 324px, height: **741px** (= the FULL hero height, not content height)
- background: rgba(255, 251, 252, 0.82)   <-- large semi-transparent box covering ~the whole hero
- box-shadow: rgba(43,23,36,0.08) 0 24px 64px
- border: 1px solid rgba(212,175,55,0.22)
- transform: none; willChange: auto

### h1
- fontSize: 57.2px
- textShadow: rgba(210,121,175,0.14) 0 14px 40px   <-- 40px blur text shadow on a 57px heading
- transform: none; willChange: auto

### p
- fontSize: 16.8px
- textShadow: rgba(255,248,240,0.4) 0 1px 8px
- animated with opacity 0->1 AND translateX

### .home-hero (parent)
- contain: paint; overflow: hidden
- background: linear-gradient(90deg, #fdf0f7 0 46%, transparent 46%), #d8c0a4

### .home-hero > picture
- filter: saturate(0.94) contrast(0.96)   <-- full-viewport filtered image
- opacity: 0.58
- transform: matrix(1.06,...)
- width 364px, height 741px

### .home-hero__overlay
- two stacked linear-gradients (one mostly opaque white/pink)

### .home-hero__gold-bloom
- animationPlayState: running (starts when hero --entered, i.e. during the entrance window)
- radial-gradient, translate+opacity keyframes

## Confirmed defect introduced by round 1
The mobile rule `top:0; bottom:0; margin-block:auto; transform:none` makes an absolutely
positioned auto-height box fill the whole available block (measured height 741px vs the 625px
content height when sized to content). The large semi-transparent panel is therefore ~a full
screen tall. Fix: size the box to its content and centre it without a transform that Framer
would clobber (e.g. `height: fit-content`), or use flex centring on the parent.

## What the entrance animates (heroEntrance.js)
- x: '32vw' -> '0vw' over 0.72s, ease [0.33,1,0.68,1]
- h1: translate only (no opacity)
- p, cta: translate + opacity 0 -> 1
- stagger 0.09s

## Prime suspects for the remaining jank (to verify)
1. The 40px-blur `text-shadow` on the 57px h1: re-rastering a large blurred shadow while the
   layer moves is expensive on a mid/low handset.
2. The `opacity` fade on `p`/`cta`: an animating alpha over an already busy hero stack forces
   per-frame blending of a large area.
3. The full-viewport `filter` on `.home-hero>picture` combined with the moving content above it.
4. The panel being ~full-screen tall (defect above) increases the painted/blended area.
5. `contain: paint` on the hero forcing a full-hero clip recompute.

## Measurement limitation (honest)
The in-app browser tab is backgrounded/throttled while the agent works, so requestAnimationFrame
is suspended and the entrance cannot be traced there. Real-handset frame timing is NOT MEASURED
by the agent; the human is testing on a physical phone.
