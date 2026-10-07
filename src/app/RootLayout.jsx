import { useEffect, useState } from 'react'
import AppRouteTransition from '../components/common/AppRouteTransition.jsx'
import PWAInstallBanner from '../components/common/PWAInstallBanner.jsx'
import FloatingWhatsAppButton from '../components/common/FloatingWhatsAppButton.jsx'
import { holdRevealGate, releaseRevealGate } from '../utils/revealGate.js'
import { isHomeSplashActive, watchHomeSplashFade } from '../utils/homeSplash.js'

const SPLASH_GATE_HOLD = 'home-splash'

export default function RootLayout() {
  /* The splash itself lives in index.html (HTML/CSS, compositor-timed) and decides
     on its own whether to show: cold load of `/`, once per session. React only
     reacts to it. The route outlet renders behind it, so the page warms up while
     the splash is on screen; the reveal gate stays shut until the fade STARTS, so
     the entrance plays through the fade rather than unseen behind it. */
  const [isSplashHolding, setIsSplashHolding] = useState(isHomeSplashActive)

  useEffect(() => {
    if (!isSplashHolding) return undefined

    holdRevealGate(SPLASH_GATE_HOLD)
    const stopWatching = watchHomeSplashFade(() => {
      releaseRevealGate(SPLASH_GATE_HOLD)
      setIsSplashHolding(false)
    })

    return () => {
      stopWatching()
      releaseRevealGate(SPLASH_GATE_HOLD)
    }
  }, [isSplashHolding])

  return (
    <>
      {/* `inert` while the splash holds: the splash is pointer-events:none so
          scrolling keeps working, which would otherwise let a tap land on the
          page mounted behind it. `inert` blocks activation and focus, not scroll. */}
      <div inert={isSplashHolding ? true : undefined}>
        <AppRouteTransition />
      </div>
      <PWAInstallBanner />
      <FloatingWhatsAppButton />
    </>
  )
}
