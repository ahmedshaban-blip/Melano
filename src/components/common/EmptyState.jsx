export function EmptyState({ title, description }) {
  return (
    <section className="empty-state surface-card">
      <h2>{title}</h2>
      <p>{description}</p>
    </section>
  )
}
