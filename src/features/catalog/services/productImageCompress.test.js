import { afterEach, describe, expect, it, vi } from 'vitest'
import { compressProductImage, fitWithin } from './productImageCompress.js'

const BIG_BYTES = 200 * 1024

function pngFile(name = 'photo.png', bytes = BIG_BYTES) {
    return new File([new Uint8Array(bytes)], name, { type: 'image/png' })
}

function stubCanvas({ width = 3000, height = 2000, outputSize = 50 * 1024, outputType = 'image/webp' } = {}) {
    vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width, height, close: vi.fn() })))
    vi.stubGlobal(
        'OffscreenCanvas',
        class {
            constructor(w, h) {
                this.width = w
                this.height = h
            }
            getContext() {
                return { drawImage: vi.fn() }
            }
            convertToBlob() {
                return Promise.resolve(new Blob([new Uint8Array(outputSize)], { type: outputType }))
            }
        }
    )
}

afterEach(() => {
    vi.unstubAllGlobals()
})

describe('fitWithin', () => {
    it('scales the longest side down to the max and keeps the aspect ratio', () => {
        expect(fitWithin(3000, 2000, 1600)).toEqual({ width: 1600, height: 1067 })
        expect(fitWithin(1000, 800, 1600)).toEqual({ width: 1000, height: 800 })
        expect(fitWithin(0, 0, 1600)).toEqual({ width: 0, height: 0 })
    })
})

describe('compressProductImage', () => {
    it('returns the original file for a non-compressible type', async () => {
        stubCanvas()
        const svg = new File([new Uint8Array(BIG_BYTES)], 'logo.svg', { type: 'image/svg+xml' })
        expect(await compressProductImage(svg)).toBe(svg)
    })

    it('returns the original file when it is already small enough', async () => {
        stubCanvas()
        const small = pngFile('small.png', 40 * 1024)
        expect(await compressProductImage(small)).toBe(small)
    })

    it('returns a smaller WebP file when re-encoding reduces the bytes', async () => {
        stubCanvas({ outputSize: 50 * 1024 })
        const result = await compressProductImage(pngFile('hair-serum.png'))
        expect(result.type).toBe('image/webp')
        expect(result.name).toBe('hair-serum.webp')
        expect(result.size).toBeLessThan(BIG_BYTES)
    })

    it('keeps the original when the re-encoded blob is not smaller', async () => {
        stubCanvas({ outputSize: BIG_BYTES + 10 })
        const original = pngFile('heavy.png')
        expect(await compressProductImage(original)).toBe(original)
    })

    it('keeps the original when decoding fails', async () => {
        vi.stubGlobal('createImageBitmap', vi.fn(async () => {
            throw new Error('decode failed')
        }))
        const original = pngFile('broken.png')
        expect(await compressProductImage(original)).toBe(original)
    })

    it('returns the input unchanged when no file is provided', async () => {
        expect(await compressProductImage(null)).toBeNull()
    })
})
