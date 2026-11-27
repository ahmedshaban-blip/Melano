import { renderHook, act, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../../catalog/index.js', () => ({
  createProduct: vi.fn().mockResolvedValue(undefined),
  updateProduct: vi.fn().mockResolvedValue(undefined),
  productFormFromRow: vi.fn(() => ({})),
  productRow: vi.fn(),
  productImageUrlFallback: () => '/images/product-unavailable.jpeg',
  uploadedProductImageUrl: vi.fn(),
  DEFAULT_MIN_STOCK: 5,
  fetchInventoryMinStockLevel: vi.fn().mockResolvedValue(5),
}))

const verifyImageDisplays = vi.fn()
vi.mock('../services/imageUrlVerification.js', async () => {
  const actual = await vi.importActual('../services/imageUrlVerification.js')
  return { ...actual, verifyImageDisplays: (...args) => verifyImageDisplays(...args) }
})

const { useProductForm } = await import('./useProductForm.js')

function renderForm() {
  return renderHook(() => useProductForm(), {
    wrapper: ({ children }) => <MemoryRouter>{children}</MemoryRouter>,
  })
}

describe('useProductForm image link verification', () => {
  beforeEach(() => {
    verifyImageDisplays.mockReset()
  })

  it('blocks saving when the link cannot be displayed and shows the message', async () => {
    verifyImageDisplays.mockResolvedValue({ ok: false, reason: 'error' })
    const { result } = renderForm()

    act(() => {
      result.current.externalImageChanged({ target: { value: 'https://alhabeebmarket.com/storage/product/24136/18533.jpg' } })
    })

    await act(async () => {
      await result.current.productFormSubmitted({ preventDefault: vi.fn() })
    })

    expect(result.current.errorMessage).toBe('برجاء تغيير لينك الصورة واختيار صورة أخري')
    expect(result.current.saveStatus).toBe('idle')
    const { createProduct, updateProduct } = await import('../../../catalog/index.js')
    expect(createProduct).not.toHaveBeenCalled()
    expect(updateProduct).not.toHaveBeenCalled()
  })

  it('allows saving a link that displays, and derives status "valid"', async () => {
    verifyImageDisplays.mockResolvedValue({ ok: true })
    const { result } = renderForm()

    act(() => {
      result.current.externalImageChanged({ target: { value: 'https://good.example.com/plain.jpg' } })
    })
    expect(result.current.imageCheckStatus).toBe('checking')

    await waitFor(() => expect(result.current.imageCheckStatus).toBe('valid'))

    await act(async () => {
      await result.current.productFormSubmitted({ preventDefault: vi.fn() })
    })
    const { createProduct } = await import('../../../catalog/index.js')
    expect(createProduct).toHaveBeenCalledTimes(1)
  })
})
