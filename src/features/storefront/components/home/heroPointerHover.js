// Hover capability is fixed for a given device, but the pointer handler used to
// re-evaluate window.matchMedia on every single pointermove. Resolve it once
// per document instead.
let hoverCapable = null

export function canHoverPointer() {
  if (hoverCapable === null && typeof window !== 'undefined') {
    hoverCapable = window.matchMedia('(hover: hover)').matches
  }
  return hoverCapable === true
}
