import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, renderHook, screen, act, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import '@testing-library/jest-dom'

import HomePage from './HomePage.jsx'
import {
  useRevealGate,
  forceRevealGateOpen,
  markRouteTransitionComplete,
  resetRevealGate,
  armRevealGateFallback,
} from '../../utils/revealGate.js'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { useCart } from '../../context/CartContext.jsx'
import { useAuthInterception } from '../../context/AuthBarrierContext.jsx'
import { activeProductRows } from '../../services/productService.js'
import { wishlistProductIds } from '../../services/wishlistService.js'
import { fetchCustomerServicePhone } from '../../services/cartService.js'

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
