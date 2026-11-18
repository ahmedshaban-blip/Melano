export function SuggestionGroup({ title, icon, values, onSelect }) {
  return <section className="home-search__group"><h3>{title}</h3><ul className="home-search__suggestions">{values.map((value) => <li key={value}><button type="button" onClick={() => onSelect(value)}><span className="material-symbols-outlined">{icon}</span>{value}</button></li>)}</ul></section>
}
