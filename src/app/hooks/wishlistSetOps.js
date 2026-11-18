// Pure Set helpers for wishlist membership updates. Each returns a NEW Set so
// React sees a changed reference, and the toggle is a single source of truth for
// the optimistic and rollback paths.
export function withToggledProductId(set, productId, shouldAdd) {
  const next = new Set(set)
  if (shouldAdd) next.add(productId)
  else next.delete(productId)
  return next
}

export function withAddedProductId(set, productId) {
  return new Set(set).add(productId)
}

export function withDeletedProductId(set, productId) {
  const next = new Set(set)
  next.delete(productId)
  return next
}
