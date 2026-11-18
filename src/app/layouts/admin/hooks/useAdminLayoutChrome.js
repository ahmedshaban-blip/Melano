import { useEffect, useState } from 'react'
import { currentUser, signOut } from '../../../../features/auth/index.js'

// AdminLayout's transient chrome and identity: sidebar/menu visibility, the
// command palette, the signed-in user, and sign-out.
export function useAdminLayoutChrome() {
  const [user, setUser] = useState(null)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsCommandPaletteOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    let isMounted = true
    async function loadUser() {
      try {
        const u = await currentUser()
        if (isMounted) setUser(u)
      } catch (err) {
        console.error('Error fetching admin user:', err)
      }
    }
    loadUser()
    return () => { isMounted = false }
  }, [])

  const handleSignOut = async () => {
    try {
      await signOut()
      window.location.href = '/'
    } catch (err) {
      console.error('Error signing out:', err)
    }
  }

  // Fallback defaults for an incomplete admin record.
  const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'المدير'
  const displayEmail = user?.email || 'milano-luxury.it'

  return {
    openSidebar: () => setIsSidebarOpen(true),
    openCommandPalette: () => setIsCommandPaletteOpen(true),
    commandPaletteProps: {
      isOpen: isCommandPaletteOpen,
      onClose: () => setIsCommandPaletteOpen(false),
    },
    sidebarProps: {
      isSidebarOpen,
      isMenuOpen,
      displayName,
      displayEmail,
      avatarLetter: displayName[0].toUpperCase(),
      onCloseSidebar: () => setIsSidebarOpen(false),
      onToggleMenu: () => setIsMenuOpen((open) => !open),
      onCloseMenu: () => setIsMenuOpen(false),
      onSignOut: handleSignOut,
    },
  }
}
