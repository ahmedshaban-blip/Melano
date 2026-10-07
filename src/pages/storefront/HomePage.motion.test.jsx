import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, renderHook, screen, act, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom'

import HomePage from './HomePage.jsx'
import { HERO_SLIDE_X, heroEntrance } from './heroEntrance.js'
import { useScrollParallaxEnabled } from '../../hooks/useScrollParallaxEnabled.js'
import {
  useRevealGate,
  forceRevealGateOpen,
  markRouteTransitionComplete,
  resetRevealGate,
  armRevealGateFallback,
  holdRevealGate,
  releaseRevealGate,
} from '../../utils/revealGate.js'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useCart } from '../../context/CartContext.jsx'
import { useAuthInterception } from '../../context/AuthBarrierContext.jsx'
import { activeProductRows } from '../../services/productService.js'
import { wishlistProductIds } from '../../services/wishlistService.js'
import { fetchCustomerServicePhone } from '../../services/cartService.js'

const { useScrollSpy } = vi.hoisted(() => ({ useScrollSpy: vi.fn() }))

// Partial mock: every export stays real, but `useScroll` is spied so a test can
// assert whether a scroll subscription was mounted at all. Its value in jsdom
// is always 0, so the rendered transform cannot distinguish the two variants.
vi.mock('framer-motion', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useScroll: (...args) => {
      useScrollSpy(...args)
      return actual.useScroll(...args)
    },
  }
})

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  }
})

vi.mock('../../hooks/useAuthSession.js', () => ({
  useAuthSession: vi.fn(),
}))

vi.mock('../../context/CartContext.jsx', () => ({
  useCart: vi.fn(),
}))

vi.mock('../../context/AuthBarrierContext.jsx', () => ({
  useAuthInterception: vi.fn(),
}))

vi.mock('../../services/productService.js', () => ({
  activeProductRows: vi.fn(),
  productCardFromRow: (row) => ({
    id: row.id,
    brand: row.brand,
    title: row.title,
    price: row.price,
    originalPrice: row.original_price,
    imageUrl: row.image_urls?.[0] || 'fallback-img.png',
  }),
  formatCurrency: (val) => `${val} EGP`,
  productImageUrlFallback: () => 'fallback-img.png',
  searchProducts: vi.fn().mockResolvedValue([]),
  searchSuggestionsFromProducts: vi.fn().mockReturnValue({ products: [], brands: [] }),
}))

vi.mock('../../services/wishlistService.js', () => ({
  addWishlistItem: vi.fn(),
  removeWishlistItem: vi.fn(),
  wishlistProductIds: vi.fn(),
}))

vi.mock('../../services/cartService.js', () => ({
  fetchCustomerServicePhone: vi.fn(),
}))

/* Drives `useScrollParallaxEnabled` from explicit inputs instead of a real media
   query, so every branch is reachable without a specific jsdom viewport. The
   stub is installed as a side effect of the call — a wrapper component would
   restore it before the hook's state initialiser ran. */
const mediaState = { width: 1366, reducedMotion: false }

function installMatchMedia({ width = 1366, reducedMotion = false } = {}) {
  mediaState.width = width
  mediaState.reducedMotion = reducedMotion
  window.matchMedia = (query) => ({
    matches: query.includes('max-width') ? mediaState.width <= 768 : mediaState.reducedMotion,
    media: query,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
  })
}

const mockProducts = [
  {
    id: 'prod-1',
    title: 'سيروم الذهب الفاخر',
    category: 'العناية بالبشرة',
    brand: 'ميلانو هيريتدج',
    price: 500,
    original_price: 600,
    status: 'نشط',
    image_urls: ['gold-serum.png'],
  },
  {
    id: 'prod-2',
    title: 'مرطب عادي للوجه',
    category: 'العناية بالبشرة',
    brand: 'ميلانو هيريتدج',
    price: 300,
    original_price: 300,
    status: 'نشط',
    image_urls: ['moistizer.png'],
  },
]

// Framer Motion's `inView()` drives `useInView` through IntersectionObserver.
// jsdom has none, and a mock that never fires would leave every gated element
// parked in its hidden state forever. This one records every observer and its
// observed targets so a test can report them all as intersecting on demand.
const intersectionObservers = []

function fireAllInView() {
  act(() => {
    for (const observer of intersectionObservers) {
      const entries = observer.targets.map((target) => ({ target, isIntersecting: true }))
      if (entries.length > 0) observer.callback(entries)
    }
  })
}

function installIntersectionObserverMock() {
  intersectionObservers.length = 0
  window.IntersectionObserver = class {
    constructor(callback) {
      this.callback = callback
      this.targets = []
      intersectionObservers.push(this)
    }

    observe(target) {
      this.targets.push(target)
    }

    unobserve(target) {
      this.targets = this.targets.filter((entry) => entry !== target)
    }

    disconnect() {
      this.targets = []
    }
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  resetRevealGate()
  window.localStorage.clear()
  installIntersectionObserverMock()

  // jsdom implements neither of these; both are called on mount.
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  window.scrollTo = () => {}

  useAuthSession.mockReturnValue({ isLoadingSession: false, user: null })
  useCart.mockReturnValue({
    addItem: vi.fn(),
    removeItem: vi.fn(),
    cartItems: [],
    addingProductId: null,
  })
  useAuthInterception.mockReturnValue({
    handleAction: vi.fn((_type, _product, callback) => callback()),
  })
  activeProductRows.mockResolvedValue(mockProducts)
  wishlistProductIds.mockResolvedValue([])
  fetchCustomerServicePhone.mockResolvedValue('01013857887')
})

afterEach(() => {
  // The gate is a module-level singleton: without this, an open gate from one
  // test would silently unlock the next one's assertions.
  resetRevealGate()
  vi.useRealTimers()
})

describe('revealGate contract', () => {
  it('forceRevealGateOpen() opens the gate for every subscriber', () => {
    const { result } = renderHook(() => useRevealGate())
    expect(result.current).toBe(false)

    act(() => {
      forceRevealGateOpen()
    })

    expect(result.current).toBe(true)
  })

  it('markRouteTransitionComplete() is idempotent and notifies once', () => {
    let renders = 0
    const { result } = renderHook(() => {
      renders += 1
      return useRevealGate()
    })

    expect(result.current).toBe(false)

    act(() => {
      markRouteTransitionComplete()
    })
    const rendersAfterFirstCall = renders
    expect(result.current).toBe(true)

    act(() => {
      markRouteTransitionComplete()
      markRouteTransitionComplete()
    })

    expect(result.current).toBe(true)
    // A second/third call must not re-notify: the reveal already played, and
    // re-rendering every gated element again is the cost this module removed.
    expect(renders).toBe(rendersAfterFirstCall)
  })

  it('armRevealGateFallback() opens the gate after the transition window plus its safety margin', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useRevealGate())
    expect(result.current).toBe(false)

    act(() => {
      armRevealGateFallback(400)
    })

    // The margin is what stops a route transition that never fires
    // onAnimationComplete from stranding the page at opacity: 0.
    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(result.current).toBe(false)

    act(() => {
      vi.advanceTimersByTime(250)
    })
    expect(result.current).toBe(true)
  })

  it('resetRevealGate() cancels a stale fallback from the previous navigation', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useRevealGate())

    act(() => {
      armRevealGateFallback(400)
      resetRevealGate()
      vi.advanceTimersByTime(650)
    })

    expect(result.current).toBe(false)
  })

  it('holds the gate closed while the home intro is still covering the page', () => {
    const { result } = renderHook(() => useRevealGate())
    expect(result.current).toBe(false)

    act(() => {
      holdRevealGate('home-intro')
    })

    // The route transition finishes long before the splash does, so without a
    // hold the whole entrance choreography would play behind an opaque overlay
    // and the user would arrive at an already-settled page.
    act(() => {
      markRouteTransitionComplete()
    })
    expect(result.current).toBe(false)

    act(() => {
      releaseRevealGate('home-intro')
    })
    expect(result.current).toBe(true)
  })

  it('ignores a hold that was never released', () => {
    const { result } = renderHook(() => useRevealGate())

    act(() => {
      holdRevealGate('home-intro')
    })
    act(() => {
      markRouteTransitionComplete()
    })
    expect(result.current).toBe(false)

    // A leaked hold would strand the page at opacity 0 forever, so the
    // fallback must still be able to break through it.
    act(() => {
      forceRevealGateOpen()
    })
    expect(result.current).toBe(true)
  })

  it('resetRevealGate() closes it again for the next navigation', () => {
    const { result } = renderHook(() => useRevealGate())

    act(() => {
      forceRevealGateOpen()
    })
    expect(result.current).toBe(true)

    act(() => {
      resetRevealGate()
    })
    expect(result.current).toBe(false)
  })
})

describe('HomePage reveal behaviour', () => {
  function renderHomePage() {
    return render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    )
  }

  async function countObserversFor(rows) {
    activeProductRows.mockResolvedValue(rows)
    const { container, unmount } = renderHomePage()

    await waitFor(() => {
      expect(container.querySelectorAll('.home-arrivals-grid .product-card').length).toBeGreaterThan(0)
    })

    const count = intersectionObservers.length
    unmount()
    installIntersectionObserverMock()
    return count
  }

  it('renders the hero heading and the gated sections', async () => {
    const { container } = renderHomePage()

    expect(
      screen.getByRole('heading', { level: 1, name: /إعادة تعريف الأناقة/ })
    ).toBeInTheDocument()
    expect(container.querySelector('.home-promo')).toBeInTheDocument()
    expect(container.querySelector('.home-newsletter')).toBeInTheDocument()

    await waitFor(() => {
      // Rendered in both grids: prod-1 is in arrivals *and* carries a discount,
      // so it is also in the sale grid.
      expect(screen.getAllByText('سيروم الذهب الفاخر').length).toBeGreaterThan(0)
    })
  })

  it('turns scroll-linked parallax off on compact viewports', () => {
    installMatchMedia({ width: 390 })

    const { result } = renderHook(() => useScrollParallaxEnabled())

    expect(result.current).toBe(false)
  })

  it('keeps scroll-linked parallax on wide viewports', () => {
    installMatchMedia({ width: 1366 })

    const { result } = renderHook(() => useScrollParallaxEnabled())

    expect(result.current).toBe(true)
  })

  it('turns scroll-linked parallax off when reduced motion is requested', () => {
    installMatchMedia({ width: 1366, reducedMotion: true })

    const { result } = renderHook(() => useScrollParallaxEnabled())

    expect(result.current).toBe(false)
  })

  it('mounts no scroll subscription on compact viewports', () => {
    installMatchMedia({ width: 390 })
    useScrollSpy.mockClear()

    renderHomePage()

    // The property that matters is not what the transform contains but whether a
    // `useScroll` subscription exists at all. That is what re-measures layout on
    // every scroll event — the thing a zeroed output range does not avoid.
    expect(useScrollSpy).not.toHaveBeenCalled()
  })

  it('mounts the scroll subscription on wide viewports', () => {
    installMatchMedia({ width: 1366 })
    useScrollSpy.mockClear()

    renderHomePage()

    expect(useScrollSpy).toHaveBeenCalled()
  })

  it('holds the hero entrance shut while the reveal gate is closed', () => {
    installMatchMedia({ width: 1366 })
    const { container } = renderHomePage()
    forceRevealGateOpen()
    resetRevealGate()

    const heading = container.querySelector('.home-hero__content h1')
    const body = container.querySelector('.home-hero__content p')

    // Gated, not ungated: the intro covers the page while this is held, and an
    // ungated entrance plays out behind it and is gone before the splash lifts.
    expect(heading.style.transform).not.toMatch(/translateX\(0px\)/)
    expect(body.style.opacity).toBe('0')
  })

  it('plays the hero entrance once the reveal gate opens', async () => {
    installMatchMedia({ width: 1366 })
    const { container } = renderHomePage()
    forceRevealGateOpen()
    resetRevealGate()

    const heading = container.querySelector('.home-hero__content h1')
    const body = container.querySelector('.home-hero__content p')
    const cta = container.querySelector('.home-hero__cta')

    await act(async () => {
      markRouteTransitionComplete()
    })

    // Framer writes the settled value only once the animation has actually run,
    // so this waits for the end of the transition rather than the frame that
    // started it. Compared numerically: the last sampled frame of a tween lands
    // within a hair of the target rather than exactly on it.
    const settled = (el) => Number.parseFloat(el.style.opacity) > 0.99
    await waitFor(() => {
      expect(settled(body)).toBe(true)
      expect(settled(cta)).toBe(true)
    }, { timeout: 3000 })
    expect(heading.style.transform).not.toMatch(/translateX\(100vw\)/)
  })

  it('never fades the hero heading, because it is the LCP element', () => {
    // A text node only counts as painted once it paints, so an `opacity: 0`
    // start delays LCP by the whole animation — that cost 650ms when the block
    // faded in together. The heading translates; only the body and the CTA fade.
    const { heading, body, cta } = heroEntrance({ ready: false, reduceMotion: false })

    expect(heading.initial).not.toHaveProperty('opacity')
    expect(heading.animate).not.toHaveProperty('opacity')
    expect(body.initial.opacity).toBe(0)
    expect(cta.initial.opacity).toBe(0)
  })

  it('drops the hero entrance delay to zero when reduced motion is requested', () => {
    const normal = heroEntrance({ ready: true, reduceMotion: false })
    const reduced = heroEntrance({ ready: true, reduceMotion: true })

    expect(normal.body.transition.duration).toBeGreaterThan(0)
    expect(reduced.body.transition.duration).toBe(0)
    expect(reduced.cta.transition.delay).toBe(0)
    // The stagger is part of the choreography, so it goes too.
    expect(reduced.body.transition.delay).toBe(reduced.cta.transition.delay)
  })

  it('still keeps the hero entrance gated under reduced motion', () => {
    // Reduced motion changes the duration, not the ordering: the content must
    // not appear behind the splash just because it is no longer animating.
    const held = heroEntrance({ ready: false, reduceMotion: true })

    expect(held.body.animate.opacity).toBe(0)
    expect(held.heading.animate.x).toBe(HERO_SLIDE_X)
  })

  it('does not animate the full-viewport hero image opacity on scroll', () => {
    const { container } = renderHomePage()
    const heroPicture = container.querySelector('.home-hero > picture')

    expect(heroPicture).toBeInTheDocument()
    expect(heroPicture.style.opacity).toBe('')
  })

  it('does not spend one IntersectionObserver per product card', async () => {
    // The property that matters is not the absolute count but whether it grows
    // with the data. A per-card reveal made every observer fire inside the same
    // few frames of scroll, so the entrance started as many independent
    // animations at once and read as elements "popping in" one behind another.
    const fewProducts = await countObserversFor(mockProducts)
    const manyProducts = await countObserversFor([
      ...mockProducts,
      { id: 'prod-3', title: 'روج وردي', category: 'مكياج', brand: 'ميلانو', price: 180, original_price: 220, image_urls: ['lipstick.png'] },
      { id: 'prod-4', title: 'عطر مساسي', category: 'عطور', brand: 'ميلانو', price: 700, original_price: 700, image_urls: ['perfume.png'] },
      { id: 'prod-5', title: 'ماسك الشعر', category: 'العناية بالشعر', brand: 'ميلانو', price: 240, original_price: 320, image_urls: ['hair-mask.png'] },
      { id: 'prod-6', title: 'كريم اطفال', category: 'مستلزمات الأطفال', brand: 'ميلانو', price: 150, original_price: 150, image_urls: ['kids.png'] },
    ])

    expect(manyProducts).toBe(fewProducts)
  })

  it('leaves gated sections hidden no matter how long the gate stays closed', async () => {
    const { container } = renderHomePage()
    fireAllInView()

    const promo = container.querySelector('.home-promo')
    const newsletter = container.querySelector('.home-newsletter')
    expect(promo.style.opacity).toBe('0')

    // Poll across the whole window rather than sampling once at the end. The
    // pre-Phase-3 code ran one `setTimeout(400)` per element, so the reveal
    // starts at ~400ms and runs ~900ms; a single sample at +1500ms only caught
    // it about 1 run in 3, because whether Framer's rAF loop had committed a
    // frame by then is a race. Sampling every 50ms for 2s cannot miss a 900ms
    // animation. (Faking timers instead is not an option: replacing global
    // rAF breaks Framer's frameloop for every later test in the file.)
    const deadline = Date.now() + 2000
    let maxOpacity = 0
    while (Date.now() < deadline) {
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50))
      })
      maxOpacity = Math.max(maxOpacity, Number(promo.style.opacity) || 0)
    }

    expect(maxOpacity).toBe(0)
    expect(newsletter.style.opacity).toBe('0')
  })

  it('reveals the hero and the gated sections once the gate opens', async () => {
    const { container } = renderHomePage()
    fireAllInView()

    const heroHeading = screen.getByRole('heading', { level: 1, name: /إعادة تعريف الأناقة/ })
    const promo = container.querySelector('.home-promo')

    act(() => {
      forceRevealGateOpen()
    })

    /* The hero heading is the LCP element and is NOT gate-gated. It used to be
       authored `initial={{ opacity: 0, x: 100, scale: 0.97 }}`, which meant the
       heading could not be reported as painted until a 0.9s fade was nearly
       over — measured at 4332ms locally / 5036ms live, against 3520ms after the
       change. It now animates `x` only, so there is no opacity to wait for and
       no state in which the LCP element can be stranded invisible.

       Asserted as "not explicitly transparent" rather than "> 0", because a
       missing inline opacity is the stronger guarantee: the element is painted
       from its first frame rather than animated toward visibility. A bare
       `Number('') > 0` assertion passes for an invisible heading and fails for
       a correct one. */
    expect(heroHeading.style.opacity === '' || Number(heroHeading.style.opacity) > 0).toBe(true)
    expect(heroHeading).toBeInTheDocument()

    // The promo banner *is* gate-gated, so it is the assertion that actually
    // covers the shared-signal swap.
    await waitFor(
      () => {
        expect(Number(promo.style.opacity)).toBeGreaterThan(0)
      },
      { timeout: 4000 }
    )
  })
})
