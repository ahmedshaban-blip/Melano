import { expect, test } from './visual/visual-fixture.js'

// The admin must be stopped from saving a product whose image cannot actually
// be displayed. Some catalogue hosts hotlink-protect their images: they answer
// 200 when opened directly but 403 text/html when embedded, so the browser
// blocks them (ERR_BLOCKED_BY_ORB) and the storefront shows a placeholder.
//
// The check is a real <img> load from the page, so this e2e uses a real
// protected URL and lets the browser hit the real host.
const PROTECTED_URL = 'https://alhabeebmarket.com/storage/product/24136/18533.jpg'

test.describe('admin image link verification', () => {
  test.use({ authMode: 'admin' })

  test('rejects a hotlink-protected image link before saving', async ({ visualPage }) => {
    const { page } = visualPage

    await page.goto('/admin/inventory/add', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('#product-image-file')).toBeAttached({ timeout: 15000 })

    const urlInput = page.getByPlaceholder('https://example.com/product.jpg')
    await urlInput.fill(PROTECTED_URL)

    // The storefront-style probe fails, and the admin is told to change it.
    const rejection = page.getByRole('alert').filter({ hasText: 'برجاء تغيير لينك الصورة واختيار صورة أخري' })
    await expect(rejection.first()).toBeVisible({ timeout: 15000 })

    // Saving is blocked: we stay on the form and the message remains.
    await page.getByRole('button', { name: 'حفظ المنتج' }).click()
    await expect(rejection.first()).toBeVisible({ timeout: 15000 })
    await expect(page).toHaveURL(/\/admin\/inventory\/add$/)
  })

  test('accepts an image link that displays', async ({ visualPage }) => {
    const { page } = visualPage

    await page.goto('/admin/inventory/add', { waitUntil: 'domcontentloaded' })
    await expect(page.locator('#product-image-file')).toBeAttached({ timeout: 15000 })

    const urlInput = page.getByPlaceholder('https://example.com/product.jpg')
    await urlInput.fill('https://cloudinary.images-iherb.com/image/upload/f_auto,q_auto:eco/images/opc/opc03891/l/26.jpg')

    // No rejection message appears for a healthy link.
    await expect(page.getByText('برجاء تغيير لينك الصورة واختيار صورة أخري')).toHaveCount(0)
  })
})
