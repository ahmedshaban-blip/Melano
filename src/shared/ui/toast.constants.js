/**
 * How long the toast stays on screen before it starts to leave.
 *
 * Long enough to read the longest message we actually raise — the cart's stock
 * errors carry two numbers and run ~59 characters, which is two to three lines
 * on a 320px phone — and short enough that it is gone before it becomes clutter
 * over the page. Matches the 3s the wishlist page has always used, so every
 * surface now agrees.
 */
export const TOAST_VISIBLE_MS = 3000

/** Duration of the leave animation; must match `melano-toast-slide-out`. */
export const TOAST_EXIT_MS = 220

/**
 * Shown whenever a request exceeds what is on the shelf.
 *
 * Shared by the cart's quantity stepper and the product page's, so the two
 * surfaces cannot phrase the same limit differently — the product page used to
 * silently clamp with no message at all while the cart raised this one.
 */
export const STOCK_EXCEEDED_MESSAGE = 'العدد المطلوب اكبر من المتوفر حاليا'
