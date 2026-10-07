import { beforeEach, describe, expect, it, vi, afterEach } from 'vitest'
import { render, renderHook, screen, act } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import '@testing-library/jest-dom'

import AppRouteTransition from './AppRouteTransition.jsx'
import { resetRevealGate, useRevealGate } from '../../utils/revealGate.js'

function installMatchMedia(reducedMotion) {
  window.matchMedia = (query) => ({
    matches: query === '(prefers-reduced-motion: reduce)' ? reducedMotion : false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  })
}

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<AppRouteTransition />}>
          <Route path="/" element={<div>home page</div>} />
          <Route path="/admin" element={<div>admin page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>
  )
}

// jsdom has no `AnimationEvent`, so React registers its animation handlers
// under the vendor-prefixed name (`webkitAnimationEnd`) and a plain
// `animationend` dispatch never reaches them. Real browsers expose
// `AnimationEvent`, where the same handlers fire on `animationend`.
function finishRouteEnter(element) {
  act(() => {
    element.dispatchEvent(new Event('webkitAnimationEnd', { bubbles: true }))
  })
}

beforeEach(() => {
  vi.clearAllMocks()
  resetRevealGate()
  installMatchMedia(false)
})

afterEach(() => {
  resetRevealGate()
  vi.useRealTimers()
  delete window.matchMedia
})

describe('AppRouteTransition (CSS entrance)', () => {
  it('drives the storefront entrance from CSS variables, not framer-motion', () => {
    renderAt('/')

    const main = screen.getByText('home page').closest('main')
    expect(main).toHaveClass('app-route-transition')
    expect(main.style.getPropertyValue('--app-route-duration')).toBe('400ms')
    expect(main.style.getPropertyValue('--app-route-distance')).toBe('18px')
  })

  it('uses the shorter utilitarian timing off the storefront', () => {
    renderAt('/admin')

    const main = screen.getByText('admin page').closest('main')
    expect(main.style.getPropertyValue('--app-route-duration')).toBe('250ms')
    expect(main.style.getPropertyValue('--app-route-distance')).toBe('12px')
  })

  it('drops to an opacity-only entrance under reduced motion', () => {
    installMatchMedia(true)
    renderAt('/')

    const main = screen.getByText('home page').closest('main')
    expect(main.style.getPropertyValue('--app-route-duration')).toBe('100ms')
    expect(main.style.getPropertyValue('--app-route-distance')).toBe('0px')
  })

  it('opens the reveal gate when the route entrance itself ends', () => {
    renderAt('/')
    const { result } = renderHook(() => useRevealGate())
    expect(result.current).toBe(false)

    finishRouteEnter(screen.getByText('home page').closest('main'))

    expect(result.current).toBe(true)
  })

  it('ignores entrance completions bubbling up from descendants', () => {
    renderAt('/')
    const { result } = renderHook(() => useRevealGate())

    finishRouteEnter(screen.getByText('home page'))

    expect(result.current).toBe(false)
  })

  it('opens the gate via the fallback if the entrance never reports completion', () => {
    vi.useFakeTimers()
    renderAt('/')
    const { result } = renderHook(() => useRevealGate())

    act(() => {
      vi.advanceTimersByTime(649)
    })
    expect(result.current).toBe(false)

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current).toBe(true)
  })
})
