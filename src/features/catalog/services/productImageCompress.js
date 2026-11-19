// Client-side downscale + WebP re-encode before upload. A product image is
// often a multi-hundred-KB PNG from a shop CDN (see memory-bank/lessons.md L8:
// taypharmacies.com ships a 256KB PNG that no proxy can shrink). Re-encoding on
// upload means no future product can introduce an oversized asset.
//
// Every failure path returns the ORIGINAL file, so the upload flow never breaks.

const MAX_DIMENSION = 1600
const WEBP_QUALITY = 0.82
const SKIP_BELOW_BYTES = 120 * 1024
const COMPRESSIBLE_TYPE = /^image\/(?:png|jpe?g|webp)$/i

/** Scales width/height down to fit within `max`, preserving aspect ratio. */
export function fitWithin(width, height, max = MAX_DIMENSION) {
    if (!width || !height) return { width: 0, height: 0 }
    const scale = Math.min(1, max / Math.max(width, height))
    return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

function renameToWebp(name) {
    return `${(name || 'image').replace(/\.[^.]+$/, '')}.webp`
}

async function loadBitmap(file) {
    if (typeof createImageBitmap === 'function') return createImageBitmap(file)
    const url = URL.createObjectURL(file)
    try {
        const image = await new Promise((resolve, reject) => {
            const node = new Image()
            node.onload = () => resolve(node)
            node.onerror = reject
            node.src = url
        })
        return { width: image.naturalWidth, height: image.naturalHeight, image, close: () => URL.revokeObjectURL(url) }
    } catch (error) {
        URL.revokeObjectURL(url)
        throw error
    }
}

async function encodeWebp(bitmap, width, height) {
    const source = bitmap.image || bitmap
    if (typeof OffscreenCanvas === 'function') {
        const canvas = new OffscreenCanvas(width, height)
        canvas.getContext('2d').drawImage(source, 0, 0, width, height)
        return canvas.convertToBlob({ type: 'image/webp', quality: WEBP_QUALITY })
    }
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.getContext('2d').drawImage(source, 0, 0, width, height)
    return new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', WEBP_QUALITY))
}

/**
 * Downscales and re-encodes a product image to WebP. Returns the original file
 * unchanged when the type is unsupported, the file is already small, or any
 * browser/image step fails, or when re-encoding would not reduce the bytes.
 * @param {File} file
 * @returns {Promise<File>}
 */
export async function compressProductImage(file) {
    if (!file || !COMPRESSIBLE_TYPE.test(file.type || '') || file.size <= SKIP_BELOW_BYTES) return file
    try {
        const bitmap = await loadBitmap(file)
        const { width, height } = fitWithin(bitmap.width, bitmap.height)
        if (!width || !height) return file
        const blob = await encodeWebp(bitmap, width, height)
        if (typeof bitmap.close === 'function') bitmap.close()
        if (!blob || blob.size >= file.size) return file
        return new File([blob], renameToWebp(file.name), { type: 'image/webp', lastModified: file.lastModified })
    } catch {
        return file
    }
}
