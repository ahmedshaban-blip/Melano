import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  IMAGE_CHECK_TIMEOUT_MS,
  IMAGE_UNREACHABLE_MESSAGE,
  verifyImageDisplays,
} from './imageUrlVerification.js'

// jsdom does not fetch images, so `new Image()` never fires onload/onerror on
// its own. These tests drive the callbacks explicitly to pin the contract.
function lastImage() {
  return globalThis.__lastImage
}

describe('verifyImageDisplays', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    const OriginalImage = globalThis.Image
    globalThis.Image = class {
      constructor() {
        globalThis.__lastImage = this
      }
    }
    globalThis.__OriginalImage = OriginalImage
  })

  afterEach(() => {
    globalThis.Image = globalThis.__OriginalImage
    delete globalThis.__lastImage
    vi.useRealTimers()
  })

  it('resolves ok once the image produces pixels', async () => {
    const promise = verifyImageDisplays('https://shop.example.com/cream.jpg')
    const image = lastImage()
    image.naturalWidth = 800
    image.onload()
    await expect(promise).resolves.toEqual({ ok: true })
  })

  it('reports an error when the image fires onerror (hotlink 403 → ORB)', async () => {
    const promise = verifyImageDisplays('https://alhabeebmarket.com/storage/product/24136/18533.jpg')
    lastImage().onerror()
    await expect(promise).resolves.toEqual({ ok: false, reason: 'error' })
  })

  it('treats a zero-width load as an error', async () => {
    const promise = verifyImageDisplays('https://shop.example.com/empty.jpg')
    const image = lastImage()
    image.naturalWidth = 0
    image.onload()
    await expect(promise).resolves.toEqual({ ok: false, reason: 'error' })
  })

  it('reports a timeout when a protected host hangs', async () => {
    const promise = verifyImageDisplays('https://slow.example.com/hang.jpg')
    vi.advanceTimersByTime(IMAGE_CHECK_TIMEOUT_MS)
    await expect(promise).resolves.toEqual({ ok: false, reason: 'timeout' })
  })

  it('honours a custom timeout', async () => {
    const promise = verifyImageDisplays('https://slow.example.com/hang.jpg', { timeoutMs: 3000 })
    vi.advanceTimersByTime(2999)
    vi.advanceTimersByTime(1)
    await expect(promise).resolves.toEqual({ ok: false, reason: 'timeout' })
  })

  it('accepts local, data and blob sources without probing', async () => {
    await expect(verifyImageDisplays('/images/product-unavailable.jpeg')).resolves.toEqual({ ok: true })
    await expect(verifyImageDisplays('data:image/png;base64,abc')).resolves.toEqual({ ok: true })
    await expect(verifyImageDisplays('blob:https://example.com/id')).resolves.toEqual({ ok: true })
  })

  it('rejects empty input', async () => {
    await expect(verifyImageDisplays('')).resolves.toEqual({ ok: false, reason: 'error' })
    await expect(verifyImageDisplays('   ')).resolves.toEqual({ ok: false, reason: 'error' })
    await expect(verifyImageDisplays(null)).resolves.toEqual({ ok: false, reason: 'error' })
  })

  it('exposes the Arabic message the admin sees', () => {
    expect(IMAGE_UNREACHABLE_MESSAGE).toBe('برجاء تغيير لينك الصورة واختيار صورة أخري')
  })
})
