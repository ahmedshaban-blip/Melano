export default function CopyrightNotice({ className = '', as: Component = 'p', startYear = 2025 }) {
  const currentYear = new Date().getFullYear()
  const yearDisplay = startYear && currentYear > startYear ? `${startYear}–${currentYear}` : `${currentYear}`

  return (
    <Component className={className}>
      <span dir="ltr" style={{ direction: 'ltr', unicodeBidi: 'bidi-override', display: 'inline-block' }}>© {yearDisplay}</span> ميلانو لمستحضرات التجميل الفاخرة. جميع الحقوق محفوظة.
    </Component>
  )
}
