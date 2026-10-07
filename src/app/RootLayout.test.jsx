import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { useEffect } from 'react'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom'

import RootLayout from './RootLayout.jsx'
import {
  useRevealGate,
  resetRevealGate,
  forceRevealGateOpen,
  markRouteTransitionComplete,
} from '../utils/revealGate.js'
import { HOME_SPLASH_FADE, HOME_SPLASH_ID } from '../utils/homeSplash.js'

vi.mock('../components/common/AppRouteTransition.jsx', () => ({
  default: function RouteOutletStub() {
    // The real component reports completion from the transition's
    // onAnimationComplete; mimic that so the hold is exercised.
    useEffect(() => {
      markRouteTransitionComplete()
    }, [])
    return <div data-testid="route-outlet">Route outlet</div>
  },
}))

vi.mock('../components/common/PWAInstallBanner.jsx', () => ({
  default: () => null,
}))

vi.mock('../components/common/FloatingWhatsAppButton.jsx', () => ({
  default: () => null,
}))

/* The splash is HTML in index.html; index.html's inline script adds `is-active`
   when it decides to show it. Recreate that state. */
function mountSplash() {
  const splash = document.createElement('div')
  splash.id = HOME_SPLASH_ID
  splash.className = 'melano-home-intro is-active'
  document.body.prepend(splash)
  return splash
}

function startFade(splash) {
  const event = new Event('animationstart')
  Object.defineProperty(event, 'animationName', { value: HOME_SPLASH_FADE })
  splash.dispatchEvent(event)
}

function GateProbe() {
  const open = useRevealGate()
  return <span data-testid="gate-probe">{open ? 'open' : 'closed'}</span>
}

function renderWithProbe(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <GateProbe />
      <RootLayout />
    </MemoryRouter>
  )
}

beforeEach(() => {
  forceRevealGateOpen()
  resetRevealGate()
})

afterEach(() => {
  document.getElementById(HOME_SPLASH_ID)?.remove()
})

describe('RootLayout home splash', () => {
  it('keeps the route outlet mounted behind the splash', () => {
    mountSplash()
    renderWithProbe('/')

    expect(screen.getByTestId('route-outlet')).toBeInTheDocument()
  })

  it('holds the reveals shut until the splash starts fading, then releases them', async () => {
    const splash = mountSplash()
    renderWithProbe('/')

    // The transition reports completion while the splash is still opaque.
    expect(screen.getByTestId('gate-probe')).toHaveTextContent('closed')

    await act(async () => {
      startFade(splash)
    })

    expect(screen.getByTestId('gate-probe')).toHaveTextContent('open')
  })

  it('keeps the route outlet unreachable until the splash starts fading', async () => {
    const splash = mountSplash()
    renderWithProbe('/')

    // The splash is pointer-events:none so scrolling still works, which means
    // clicks would otherwise land on the page that is behind it.
    expect(screen.getByTestId('route-outlet').parentElement).toHaveAttribute('inert')

    await act(async () => {
      startFade(splash)
    })

    expect(screen.getByTestId('route-outlet').parentElement).not.toHaveAttribute('inert')
  })

  it('never strands the page if the fade event never arrives', async () => {
    vi.useFakeTimers()
    try {
      mountSplash()
      renderWithProbe('/')
      expect(screen.getByTestId('gate-probe')).toHaveTextContent('closed')

      await act(async () => {
        vi.advanceTimersByTime(1600)
      })

      expect(screen.getByTestId('gate-probe')).toHaveTextContent('open')
    } finally {
      vi.useRealTimers()
    }
  })

  it('does not hold the reveals when there is no splash', () => {
    renderWithProbe('/collection')

    expect(screen.getByTestId('gate-probe')).toHaveTextContent('open')
    expect(screen.getByTestId('route-outlet').parentElement).not.toHaveAttribute('inert')
  })
})
