import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import '@testing-library/jest-dom/vitest'
import { optimizeImageUrl } from '../utils/imageOptimizer.js'
import { OptimizedImage } from './OptimizedImage.jsx'

const SOURCE = 'https://images.example.com/rose cream.jpg?v=2'

describe('OptimizedImage', () => {
  it('renders an optimized responsive image with reserved geometry', () => {
    render(<OptimizedImage src={SOURCE} alt="Rose cream" width="400" height="500" widths={[200, 400]} />)

    const image = screen.getByRole('img', { name: 'Rose cream' })
    expect(image).toHaveAttribute('src', optimizeImageUrl(SOURCE, { width: 400 }))
    expect(image).toHaveAttribute('loading', 'lazy')
    expect(image).toHaveAttribute('decoding', 'async')
    expect(image.parentElement).toHaveStyle({ aspectRatio: '400 / 500' })
    expect(image.getAttribute('srcset')).toContain(' 200w')
    expect(image.getAttribute('srcset')).toContain(' 400w')
  })

  it('supports eager high-priority images', () => {
    render(<OptimizedImage src={SOURCE} alt="Hero" width="800" height="600" loading="eager" fetchPriority="high" />)
    const image = screen.getByRole('img', { name: 'Hero' })
    expect(image).toHaveAttribute('loading', 'eager')
    expect(image).toHaveAttribute('fetchpriority', 'high')
  })

  it('reveals on load without waiting for decode', async () => {
    // The fade used to be gated on `await image.decode()`, which serialised
    // [network -> decode -> state -> 300ms fade] and delayed every image on a
    // mid phone for no bandwidth benefit. It now reveals on `load` and kicks
    // decode off in the background (`decoding="async"` keeps it off the main
    // thread; the pulse skeleton covers the frame before the raster paints).
    let resolveDecode
    render(<OptimizedImage src={SOURCE} alt="Decoded" width="400" height="500" />)
    const image = screen.getByRole('img', { name: 'Decoded' })
    image.decode = vi.fn(() => new Promise((resolve) => { resolveDecode = resolve }))

    fireEvent.load(image)
    expect(image.parentElement).toHaveClass('optimized-image--loaded')
    expect(image.decode).toHaveBeenCalled()
    await act(async () => resolveDecode())
    expect(image.parentElement).toHaveClass('optimized-image--loaded')
  })

  it('reveals a loaded image when decode rejects', async () => {
    render(<OptimizedImage src={SOURCE} alt="Decode fallback" width="400" height="500" />)
    const image = screen.getByRole('img', { name: 'Decode fallback' })
    image.decode = vi.fn().mockRejectedValue(new Error('decode unavailable'))
    fireEvent.load(image)
    await waitFor(() => expect(image.parentElement).toHaveClass('optimized-image--loaded'))
  })

  it('tries the raw source and then a local fallback without retaining srcset', () => {
    render(<OptimizedImage src={SOURCE} alt="Fallback" width="400" height="500" />)
    const image = screen.getByRole('img', { name: 'Fallback' })

    fireEvent.error(image)
    expect(image).toHaveAttribute('src', SOURCE)
    expect(image).not.toHaveAttribute('srcset')

    fireEvent.error(image)
    expect(image).toHaveAttribute('src', '/images/product-unavailable.jpeg')
    expect(image).toHaveAttribute('data-melano-fallback', 'true')
  })
})
