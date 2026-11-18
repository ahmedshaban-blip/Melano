/* Every card in the two home grids loads eagerly; the first two at high
 * priority, the rest at low.
 *
 * Measured with perf-lab/arrivals-sale-jank.mjs on a cold cache: entering these
 * grids with the photos still on the network cost 17 frames >33ms and 28 fps,
 * against 1 frame and 56 fps once the same photos were already fetched — the
 * single source of the homepage's remaining dropped frames. The photos come
 * from slow third-party hosts (gaiimnistanbul.com 819ms, medimixegypt.com
 * 433ms), so `loading="lazy"` — which only starts the download as the card
 * nears the viewport — parked that wait inside the reveal.
 *
 * Each grid renders at most 4 cards (HomePage slices to 4), so all of them load
 * eagerly: the first two at high priority (they are on screen the moment the
 * grid settles), the rest at low so the hero image's LCP is not made to compete
 * with them. HomePage also warms the same URLs as soon as the rows arrive, so
 * the bytes are usually already in flight before the sections even mount. */
export const PRIORITY_CARD_COUNT = 2
