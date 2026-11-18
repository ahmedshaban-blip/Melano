import { useState } from 'react'

export function useStoredViewMode() {
  const [viewMode, setViewMode] = useState(() => {
    try {
      return localStorage.getItem('melano_view_mode') || 'grid'
    } catch {
      return 'grid'
    }
  })

  const handleViewModeChange = (mode) => {
    setViewMode(mode)
    try {
      localStorage.setItem('melano_view_mode', mode)
    } catch (e) {
      console.error(e)
    }
  }

  return { viewMode, handleViewModeChange }
}
