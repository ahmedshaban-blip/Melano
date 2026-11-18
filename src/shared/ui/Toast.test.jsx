import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { act } from 'react'
import path from 'node:path'
import { Toast, TOAST_VISIBLE_MS, TOAST_EXIT_MS, STOCK_EXCEEDED_MESSAGE } from './Toast.jsx'
import { readStylesheetSync } from '../../test/readStylesheet.js'
import '@testing-library/jest-dom'

// The toast is the only channel for stock/progress errors raised from deep in a
// page, so its presentation is load-bearing, not cosmetic. These assertions pin
// the two defects found by measuring the rendered pill in a browser:
//
//   1. It was centred with `left: 50%` + `translateX(-50%)`, which resolves
//      against the document client width — that EXCLUDES the vertical
//      scrollbar, so on a 15px scrollbar the pill sat ~7.5px left of the true
//      screen centre at every viewport tested (360/403/768/1024/1440px).
//   2. `top: 24px` put it over the fixed 80px storefront nav, hiding the shop
//      name and the nav controls at exactly the moment the page was telling the
//      shopper something.
//
// jsdom applies no layout, so this cannot measure geometry; it guards the
// declarations that produce it.

const utilitiesCss = readStylesheetSync(
  path.resolve(process.cwd(), 'src/styles/utilities.css'),
)
const tokensCss = readStylesheetSync(
  path.resolve(process.cwd(), 'src/styles/tokens.css'),
)

function blockBody(selector, css = utilitiesCss) {
  const start = css.indexOf(selector)
  expect(start, `${selector} should exist in the stylesheet`).toBeGreaterThan(-1)
  const open = css.indexOf('{', start)
  // Walk to the matching brace so nested rules are handled.
  let depth = 0
  for (let i = open; i < css.length; i += 1) {
    if (css[i] === '{') depth += 1
    else if (css[i] === '}') {
      depth -= 1
      if (depth === 0) return css.slice(open + 1, i)
    }
  }
  throw new Error(`unbalanced braces after ${selector}`)
}

describe('Toast', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders nothing without a message', () => {
    const { container } = render(<Toast type="error" message="" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('marks errors as an assertive alert', () => {
    render(<Toast type="error" message={STOCK_EXCEEDED_MESSAGE} />)

    const alert = screen.getByRole('alert')
    expect(alert).toHaveClass('melano-toast', 'melano-toast--error')
    expect(alert).toHaveTextContent(STOCK_EXCEEDED_MESSAGE)
  })

  it('stays readable for the dwell time, then leaves', () => {
    vi.useFakeTimers()
    render(<Toast type="error" message={STOCK_EXCEEDED_MESSAGE} />)

    // Still present just before the dwell time elapses.
    act(() => { vi.advanceTimersByTime(TOAST_VISIBLE_MS - 1) })
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('alert')).not.toHaveClass('melano-toast--leaving')

    // At the threshold it starts leaving.
    act(() => { vi.advanceTimersByTime(1) })
    expect(screen.getByRole('alert')).toHaveClass('melano-toast--leaving')
  })

  it('unmounts after the fade so no invisible alert is left behind', () => {
    vi.useFakeTimers()
    render(<Toast type="error" message={STOCK_EXCEEDED_MESSAGE} />)

    // Dwell, then the exit timer — advanced separately so React can commit the
    // `leaving` render that arms the second timer.
    act(() => { vi.advanceTimersByTime(TOAST_VISIBLE_MS) })
    expect(screen.getByRole('alert')).toHaveClass('melano-toast--leaving')

    act(() => { vi.advanceTimersByTime(TOAST_EXIT_MS) })

    // A node left at opacity 0 would still be a `role="alert"` for a screen
    // reader, and one more would accumulate on every re-trigger.
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('shows again for a repeated identical message forced by the caller', () => {
    vi.useFakeTimers()
    const { rerender } = render(<Toast type="error" message={STOCK_EXCEEDED_MESSAGE} showKey={0} />)

    act(() => { vi.advanceTimersByTime(TOAST_VISIBLE_MS) })
    act(() => { vi.advanceTimersByTime(TOAST_EXIT_MS) })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    // Tapping `+` at the ceiling twice produces the SAME string, so the caller
    // bumps `showKey`; without that the second warning would be swallowed.
    rerender(<Toast type="error" message={STOCK_EXCEEDED_MESSAGE} showKey={1} />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('alert')).not.toHaveClass('melano-toast--leaving')
  })

  it('restarts the clock when a new message replaces the current one', () => {
    vi.useFakeTimers()
    const { rerender } = render(<Toast type="error" message="first" />)

    act(() => { vi.advanceTimersByTime(TOAST_VISIBLE_MS - 500) })
    expect(screen.queryByText('first')).toBeInTheDocument()

    // A second warning must not be cut short by the first one's timer.
    rerender(<Toast type="error" message="second" />)
    act(() => { vi.advanceTimersByTime(TOAST_VISIBLE_MS - 1) })
    expect(screen.queryByText('second')).toBeInTheDocument()
    expect(screen.getByRole('alert')).not.toHaveClass('melano-toast--leaving')
  })

  it('does not animate out from a falsy message', () => {
    const { container } = render(<Toast type="error" message="" />)
    expect(container.querySelector('.melano-toast--leaving')).toBeNull()
  })

  it('centres on the visual viewport, correcting for the scrollbar', () => {
    const body = blockBody('.melano-toast')
    // The scrollbar half-offset is what moves the pill onto the true centre.
    expect(body).toMatch(/left:\s*calc\(\s*50%\s*\+\s*\(100vw\s*-\s*100%\)\s*\/\s*2\s*\)/)
    expect(body).toMatch(/transform:\s*translateX\(-50%\)/)
  })

  it('clears the fixed site nav instead of covering it', () => {
    const body = blockBody('.melano-toast')
    expect(body).toMatch(/top:\s*calc\(var\(--site-nav-height/)
    expect(tokensCss).toMatch(/--site-nav-height:\s*80px/)
  })

  it('never animates transform, which would displace the centring', () => {
    // `left` + `translateX(-50%)` centres the pill; a keyframe that animated
    // `transform` replaced that and shoved it off centre.
    const frames = blockBody('@keyframes melano-toast-slide-in')
    expect(frames).not.toContain('translateX')
    expect(frames).not.toContain('translateY')
    expect(frames).toMatch(/opacity/)
  })

  it('lets a long message wrap instead of overflowing the screen', () => {
    const text = blockBody('.melano-toast__text')
    expect(text).toMatch(/white-space:\s*normal/)
    expect(text).toMatch(/overflow-wrap:\s*anywhere/)

    // The pill itself must be capped to the viewport.
    expect(blockBody('.melano-toast')).toMatch(/max-width:\s*calc\(100vw/)
  })

  it('keeps the icon from being squeezed by wrapped text', () => {
    expect(blockBody('.melano-toast__icon')).toMatch(/flex:\s*none/)
  })
})
