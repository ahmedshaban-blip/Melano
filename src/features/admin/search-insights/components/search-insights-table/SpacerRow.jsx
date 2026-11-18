'use no memo'

export function SpacerRow({ height }) {
  if (height <= 0) return null
  return (
    <tr className="search-insights-virtual-spacer" aria-hidden="true">
      <td colSpan="6" style={{ height }} />
    </tr>
  )
}
