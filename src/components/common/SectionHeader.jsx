export function SectionHeader({ eyebrow, title, description }) {
  return (
    <header className="section-header">
      <span className="eyebrow-label">{eyebrow}</span>
      <h1>{title}</h1>
      {description ? <p>{description}</p> : null}
    </header>
  )
}
