export function LegalPolicyLayout({ headerTitle, tocAriaLabel, sections }) {
  const handleSmoothScroll = (event, id) => {
    event.preventDefault()
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  return (
    <div className="policy-page" dir="rtl">
      <header className="policy-hero">
        <h1>{headerTitle}</h1>
        <p className="policy-meta">آخر تحديث: ٣ يوليو ٢٠٢٦</p>
      </header>

      <div className="policy-nav-layout">
        <aside className="policy-toc" aria-label={tocAriaLabel}>
          <h3>محتويات الصفحة</h3>
          <ul>
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} onClick={(e) => handleSmoothScroll(e, section.id)}>
                  {section.title.split(' ')[1] || section.title}
                </a>
              </li>
            ))}
          </ul>
        </aside>

        <main className="policy-content">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="policy-section">
              <h2>{section.title}</h2>
              {section.content}
            </section>
          ))}
        </main>
      </div>
    </div>
  )
}
