# Fix — product images slow on Chrome only (round 5)

## Symptom (user)
Images are slow to appear **only in Chrome on the phone**; other mobile browsers are fine.

## Root cause (confirmed): `content-visibility: auto`
`src/styles/utilities.css` set `content-visibility: auto` on the storefront's
big sections, including the ones that hold product images:

- `.home-section` (the product grids) — `content-visibility: auto; contain-intrinsic-size: auto 58rem`
- `.home-promo` (the promo banner image) — `auto 40rem`

`content-visibility: auto` makes the engine **skip layout and paint for the whole
off-screen subtree**, and — the part that matters here — that deferral also holds
back the `<img>` requests inside it.

Browser support is the reason it is *Chrome only* (caniuse / MDN, checked):
- Chrome / Chrome Android: supported since **85** (2022)
- Safari / iOS Safari: only from **18** (Sep 2024)
- Firefox: only from **125** (Sep 2024)

So on the user's phone Chrome applies the deferral (images start downloading late,
on top of `loading="lazy"`), while the other browsers **ignore the property
entirely and render/load everything normally** — exactly "slow on Chrome only".

### Measured on the dev machine (Chromium = the same engine as Chrome)
With `content-visibility: auto` present, on the home page at scrollY 0:
- **5 of 15** product images had loaded; every section past the first was `0/N`
  (its images never even started).

After removing it:
- **10 of 15** loaded immediately (the rest are two screens down; lazy still works).
- `getComputedStyle(section).contentVisibility === 'visible'`.

## Fix
Removed `content-visibility: auto` + `contain-intrinsic-size` from the two
sections that contain images (`.home-section`, `.home-promo`), keeping
`contain: layout paint style` — which delivers the original goal (a section's
animated contents no longer invalidate the rest of the page) **without** deferring
the images.

`.home-brands`, `.home-newsletter` and `.site-footer` keep `content-visibility:
auto` because they hold no images, so the deferral there is pure win.

## Verification
- `npx vitest run` → 53 files, 308 tests passed.
- Live (Chromium): product images begin loading on first paint again instead of
  waiting for their section to scroll in; section count loading 5 → 10.

## Note
This is one of three independent causes found across rounds 4–5:
1. `wsrv.nl` rejecting some sources → full-size fallback (fixed: `default=` + Photon unwrap).
2. No `preconnect`, wrong `sizes`, decode-gated fade, nothing eager (fixed).
3. `content-visibility: auto` deferring images in Chrome (fixed here).
