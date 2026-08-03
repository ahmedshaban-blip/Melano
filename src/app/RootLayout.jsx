import { useCallback, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import AppRouteTransition from '../components/common/AppRouteTransition.jsx'
import MelanoHomeIntro from '../components/common/MelanoHomeIntro.jsx'
import PWAInstallBanner from '../components/common/PWAInstallBanner.jsx'
import FloatingWhatsAppButton from '../components/common/FloatingWhatsAppButton.jsx'

export default function RootLayout() {
  const { key, pathname } = useLocation()
  const navigationType = useNavigationType()
  const [isInitialHistoryEntry] = useState(() => window.history.state?.idx === 0)
  const [completedHomeIntroKey, setCompletedHomeIntroKey] = useState(null)
  const shouldStartHomeIntro = pathname === '/' && (isInitialHistoryEntry || navigationType !== 'POP')
  const isHomeIntroActive = shouldStartHomeIntro && completedHomeIntroKey !== key

  const completeHomeIntro = useCallback(() => {
    setCompletedHomeIntroKey((completedKey) => (
      completedKey === key ? completedKey : key
    ))
  }, [key])

  return (
    <>
      {isHomeIntroActive ? (
        <MelanoHomeIntro key={key} onComplete={completeHomeIntro} />
      ) : (
        <AppRouteTransition />
      )}
      <PWAInstallBanner />
      <FloatingWhatsAppButton />
    </>
  )
}
