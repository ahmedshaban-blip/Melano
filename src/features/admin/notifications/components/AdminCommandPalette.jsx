import { useNavigate } from 'react-router-dom'
import { useCommandPaletteSearch } from './command-palette/useCommandPaletteSearch.js'
import { CommandPaletteShell } from './command-palette/CommandPaletteShell.jsx'
import { CommandPaletteSearchBar } from './command-palette/CommandPaletteSearchBar.jsx'
import { CommandPaletteResults } from './command-palette/CommandPaletteResults.jsx'
import { CommandPaletteShortcuts } from './command-palette/CommandPaletteShortcuts.jsx'

export function AdminCommandPalette({ isOpen, onClose }) {
  const navigate = useNavigate()
  const { query, setQuery, loading, results, selectedIndex, setSelectedIndex, inputRef } =
    useCommandPaletteSearch({ isOpen })

  const handleSelect = (item) => {
    if (!item) return
    onClose()
    navigate(item.path)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      onClose()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, results.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => (prev - 1 + results.length) % Math.max(1, results.length))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (results[selectedIndex]) {
        handleSelect(results[selectedIndex])
      }
    }
  }

  if (!isOpen) return null

  return (
    <CommandPaletteShell onClose={onClose}>
      {/* Search Input Bar */}
      <CommandPaletteSearchBar
        inputRef={inputRef}
        query={query}
        setQuery={setQuery}
        onKeyDown={handleKeyDown}
        loading={loading}
      />

      {/* Results List */}
      <CommandPaletteResults
        results={results}
        query={query}
        selectedIndex={selectedIndex}
        setSelectedIndex={setSelectedIndex}
        onSelect={handleSelect}
      />

      {/* Footer shortcuts hint */}
      <CommandPaletteShortcuts />
    </CommandPaletteShell>
  )
}
