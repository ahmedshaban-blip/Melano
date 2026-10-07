import { describe, expect, it, vi, beforeEach } from 'vitest'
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

vi.mock('../components/common/MelanoHomeIntro.jsx', () => ({
  default: ({ onComplete }) => (
    <div data-testid="home-intro">
      Home intro
      <button type="button" onClick={onComplete}>complete intro</button>
    </div>
  ),
}))

vi.mock('../components/common/PWAInstallBanner.jsx', () => ({
  default: () => null,
}))

vi.mock('../components/common/FloatingWhatsAppButton.jsx', () => ({
  default: () => null,
}))

function renderRootLayout(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <RootLayout />
    </MemoryRouter>
  )
}

function GateProbe() {
  const open = useRevealGate()
  return <span data-testid="gate-probe">{open ? 'open' : 'closed'}</span>
}

beforeEach(() => {
  window.history.replaceState({ idx: 0 }, '', '/')
  // The splash is shown at most once per session, and a completed intro records
  // that in sessionStorage. Without this reset a later test would start with the
  // splash already marked as seen.
  window.sessionStorage.clear()
  forceRevealGateOpen()
  resetRevealGate()
})

describe('RootLayout home intro', () => {
  it('keeps the route outlet mounted behind the decorative home intro', () => {
    renderRootLayout('/')

    expect(screen.getByTestId('home-intro')).toBeInTheDocument()
    expect(screen.getByTestId('route-outlet')).toBeInTheDocument()
  })

  it('holds the reveals shut until the intro finishes, then releases them', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <GateProbe />
        <RootLayout />
      </MemoryRouter>
    )

    // The transition reports completion while the splash is still opaque.
    expect(screen.getByTestId('gate-probe')).toHaveTextContent('closed')

    await act(async () => {
      screen.getByRole('button', { name: 'complete intro' }).click()
    })

    expect(screen.getByTestId('gate-probe')).toHaveTextContent('open')
  })

  it('keeps the route outlet unreachable until the intro finishes', () => {
    renderRootLayout('/')

    // The splash is pointer-events:none so scrolling still works, which means
    // clicks would otherwise land on the page that is now behind it.
    expect(screen.getByTestId('route-outlet').parentElement).toHaveAttribute('inert')

    act(() => {
      screen.getByRole('button', { name: 'complete intro' }).click()
    })

    expect(screen.getByTestId('route-outlet').parentElement).not.toHaveAttribute('inert')
  })

  it('does not hold the reveals on routes without the intro', () => {
    render(
      <MemoryRouter initialEntries={['/collection']}>
        <GateProbe />
        <RootLayout />
      </MemoryRouter>
    )

    expect(screen.queryByTestId('home-intro')).not.toBeInTheDocument()
    expect(screen.getByTestId('gate-probe')).toHaveTextContent('open')
  })
})
