import { expect, test } from '@playwright/test'

// The storefront used to route every product image through the wsrv.nl proxy,
// which is blocked/throttled on the user's network — the root cause of "images
// only show with VPN". The proxy is now OFF by default: images load straight
// from their origin host and wsrv.nl is never contacted.
const ORIGIN_IMAGE = 'https://cloudinary.images-iherb.com/image/upload/f_auto,q_auto:eco/images/opc/opc03891/l/26.jpg'

function product(id, imageUrl, title) {
  return {
    id,
    title,
    brand: 'ميلانو',
    category: 'عناية بالبشرة',
    description: 'x',
    price: 200,
    original_price: 250,
    quantity: 5,
    tags: [],
    status: 'نشط',
    image_urls: [imageUrl],
    created_at: '2026-01-01T00:00:00.000Z',
  }
}

async function serveProducts(page, rows) {
  await page.route(/\/rest\/v1\/products.*/, (route) =>
    route.fulfill({
      status: 200,
      headers: { 'access-control-allow-origin': '*', 'content-type': 'application/json', 'content-range': `0-${rows.length - 1}/${rows.length}` },
      body: JSON.stringify(rows),
    })
  )
}

test('product images load from their origin with no wsrv.nl request', async ({ page }) => {
  const wsrvRequests = []
  await page.route(/https:\/\/wsrv\.nl\/.*/, (route) => {
    wsrvRequests.push(route.request().url())
    return route.fallback()
  })

  await serveProducts(page, [
    product('p1', ORIGIN_IMAGE, 'منتج أول'),
    product('p2', ORIGIN_IMAGE, 'منتج ثانٍ'),
  ])

  await page.goto('/collection', { waitUntil: 'domcontentloaded' })

  const images = page.locator('.product-card__image')
  await expect(images).toHaveCount(2, { timeout: 15000 })

  for (let i = 0; i < 2; i += 1) {
    const img = images.nth(i)
    // The src must be the origin itself, never a proxy URL.
    await expect
      .poll(async () => img.getAttribute('src'), { timeout: 15000 })
      .toContain('cloudinary.images-iherb.com')

    // And the pixels must actually arrive (this is the user's symptom).
    await expect
      .poll(async () => img.evaluate((el) => el.naturalWidth), { timeout: 15000 })
      .toBeGreaterThan(0)
  }

  expect(wsrvRequests, 'no image should be routed through the proxy').toHaveLength(0)
})
