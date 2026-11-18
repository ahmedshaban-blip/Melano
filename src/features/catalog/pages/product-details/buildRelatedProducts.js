export function buildRelatedProducts(activeRows, prodData) {
  const categoryRelated = activeRows.filter(
    (row) => row.category === prodData.category && row.id !== prodData.id
  )
  const shuffledCategory = [...categoryRelated].sort(() => Math.random() - 0.5)
  let finalRelated = shuffledCategory
  if (finalRelated.length < 4) {
    const otherRelated = activeRows.filter(
      (row) => row.category !== prodData.category && row.id !== prodData.id
    )
    const shuffledOther = [...otherRelated].sort(() => Math.random() - 0.5)
    finalRelated = [...finalRelated, ...shuffledOther].slice(0, 4)
  } else {
    finalRelated = finalRelated.slice(0, 4)
  }
  return finalRelated
}
