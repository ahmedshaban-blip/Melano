/* Smoother easeOutCubic curve and shorter duration for below-fold reveals so
   card entrances settle quickly without front-loading most of the travel into
   the first frames while the user is still scrolling. */
const revealTransition = { duration: 0.55, ease: [0.33, 1, 0.68, 1] }

const cardStaggerDelay = 0.07

/* Ceiling on the per-item reveal stagger so large grids still arrive as one
   cohesive block instead of straggling cards. */
const cardStaggerCap = 6

const REVEAL_CARD_HOVER = { y: -6, scale: 1.01 }

export { revealTransition, cardStaggerDelay, cardStaggerCap, REVEAL_CARD_HOVER }
