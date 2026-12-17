function splitDescriptionSections(text) {
  const usageMatch = text.match(/طريقة\s+(?:ال)?استخدام[^:]*:\s*/)
  if (!usageMatch || usageMatch.index == null) {
    return { overview: text, usageTitle: '', steps: [] }
  }
  const overview = text.slice(0, usageMatch.index).trim()
  const usageBody = text.slice(usageMatch.index + usageMatch[0].length).trim()
  const steps = usageBody
    .split(/(?:\r?\n)+|(?<=\.)\s+/)
    .map((step) => step.trim())
    .filter(Boolean)
  return { overview, usageTitle: 'طريقة الاستخدام', steps }
}

export function ProductSupport({ product }) {
  if (!(product.description || (product.tags && product.tags.length > 0))) return null
  const { overview, usageTitle, steps } = product.description
    ? splitDescriptionSections(product.description)
    : { overview: '', usageTitle: '', steps: [] }

  return (
    <div className="product-support">
      {overview && <p className="description-text">{overview}</p>}
      {steps.length > 0 && (
        <div className="description-usage">
          <h3 className="description-usage__title">{usageTitle}</h3>
          <ul className="description-usage__steps">
            {steps.map((step, idx) => (
              <li key={idx}>{step}</li>
            ))}
          </ul>
        </div>
      )}
      {product.tags && product.tags.length > 0 && (
        <div className="product-tags">
          {product.tags.map((tag, idx) => (
            <span key={idx}>#{tag}</span>
          ))}
        </div>
      )}
    </div>
  )
}
