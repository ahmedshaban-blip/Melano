import { useCallback, useEffect, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import AppRouteTransition from '../components/common/AppRouteTransition.jsx'
import MelanoHomeIntro from '../components/common/MelanoHomeIntro.jsx'
import PWAInstallBanner from '../components/common/PWAInstallBanner.jsx'
import FloatingWhatsAppButton from '../components/common/FloatingWhatsAppButton.jsx'
import { holdRevealGate, releaseRevealGate } from '../utils/revealGate.js'

const INTRO_GATE_HOLD = 'home-intro'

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

  /* The route outlet renders behind the splash instead of replacing it, so the
     page — fonts, images, queries, layout — warms up during the ~750ms the
     splash is on screen instead of starting all at once the moment it lifts.
     The cost of that is that the route transition now finishes *behind* the
     splash, so it would open the reveal gate there and the entire entrance
     choreography would play unseen. This hold closes that window and releases
     the gate the instant the splash is gone. */
  useEffect(() => {
    if (!isHomeIntroActive) return undefined

    holdRevealGate(INTRO_GATE_HOLD)
    return () => {
      releaseRevealGate(INTRO_GATE_HOLD)
    }
  }, [isHomeIntroActive])

  return (
    <>
      {/* `inert` while the splash is up: the splash is pointer-events:none so
          that scrolling keeps working, which would otherwise let a tap land on
          the page that is now mounted behind it. `inert` blocks activation and
          focus without blocking scroll. */}
      <div inert={isHomeIntroActive ? true : undefined}>
        <AppRouteTransition />
      </div>
      {isHomeIntroActive ? (
        <MelanoHomeIntro key={key} onComplete={completeHomeIntro} />
      ) : null}
      <PWAInstallBanner />
      <FloatingWhatsAppButton />
    </>
  )
}
