export function SectionHeader({ eyebrow, title, description }) {
  return (
    <header className="section-header">
      {eyebrow ? <span className="eyebrow-label">{eyebrow}</span> : null}
      <h1>{title}</h1>
      {description ? <p>{description}</p> : null}
    </header>
  )
}
