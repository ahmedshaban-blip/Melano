import { expect, test } from './visual/visual-fixture.js'

// The audit is a work session: scan once, fix in another tab, and the fixed
// image drops off the queue WITHOUT re-running the scan.
//
// verifyImageDisplays only probes REMOTE (absolute) URLs on purpose — a relative
// /images/... path cannot be hotlink-blocked, so probing it proves nothing.
// These tests therefore serve a product whose image is remote and block that
// request, producing the same failure shape as hotlink protection.
const REMOTE_IMAGE = 'https://images.example.com/blocked-cream.jpg'

const auditProduct = {
  id: 'audit-product-1',
  title: 'كريم تجريبي محجوب',
  brand: 'ميلانو',
  category: 'العناية بالبشرة',
  description: 'x',
  price: 200,
  original_price: 250,
  quantity: 5,
  min_stock_level: 5,
  collection: 'مجموعة الصيف',
  status: 'نشط',
  tags: [],
  image_urls: [REMOTE_IMAGE],
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
}

/** Serve our own single-product catalogue for this page. */
async function serveAuditProducts(page) {
  await page.route(/\/rest\/v1\/products.*/, async (route) => {
    if (route.request().method() !== 'GET') return route.fallback()
    await route.fulfill({
      status: 200,
      headers: {
        'access-control-allow-origin': '*',
        'content-type': 'application/json',
        'content-range': '0-0/1',
      },
      body: JSON.stringify([auditProduct]),
    })
  })
}

test.describe('image audit workspace', () => {
  test.use({ authMode: 'admin' })

  test('reaches the audit page from the inventory toolbar and the sidebar', async ({ visualPage }) => {
    const { page } = visualPage

    await page.goto('/admin/inventory', { waitUntil: 'domcontentloaded' })
    await page.getByRole('button', { name: 'فحص الصور' }).click()
    await expect(page).toHaveURL(/\/admin\/inventory\/image-audit$/)

    // The sidebar carries the entry too. On desktop it is directly clickable;
    // on mobile it lives behind the collapsed menu, so assert presence there.
    await page.goto('/admin', { waitUntil: 'domcontentloaded' })
    const sidebarEntry = page.getByRole('link', { name: 'فحص الصور' })
    await expect(sidebarEntry).toHaveAttribute('href', '/admin/inventory/image-audit')

    const openMenu = page.getByRole('button', { name: 'فتح القائمة' })
    if (await openMenu.isVisible().catch(() => false)) {
      await openMenu.click()
      await sidebarEntry.click()
      await expect(page).toHaveURL(/\/admin\/inventory\/image-audit$/)
    }
  })

  test('scan flags a blocked image and fixing opens the editor in a new tab', async ({ visualPage }) => {
    const { page } = visualPage

    // The image host refuses the embedded request (403 → ORB), like a hotlink-
    // protected shop.
    await page.route(`${REMOTE_IMAGE}*`, (route) =>
      route.fulfill({ status: 403, contentType: 'text/html', body: '<html>blocked</html>' })
    )
    await serveAuditProducts(page)

    await page.goto('/admin/inventory/image-audit', { waitUntil: 'domcontentloaded' })
    await page.getByRole('button', { name: 'ابدأ الفحص' }).click()

    // The finding appears with the exact guidance message.
    const fixButton = page.getByRole('button', { name: 'إصلاح الصورة' })
    await expect(fixButton).toBeVisible({ timeout: 30000 })
    await expect(page.getByText('برجاء تغيير لينك الصورة واختيار صورة أخري').first()).toBeVisible()
    await expect(page.getByText('كريم تجريبي محجوب')).toBeVisible()

    // Fixing opens the product editor in a NEW tab, so the queue survives.
    const [editorTab] = await Promise.all([
      page.context().waitForEvent('page'),
      fixButton.click(),
    ])
    await expect(editorTab).toHaveURL(/\/admin\/inventory\/[^/]+\/edit$/)
    // The audit queue is still on the original tab, untouched.
    await expect(fixButton).toBeVisible()
  })

  test('a fixed image leaves the queue on its own, without re-scanning', async ({ visualPage }) => {
    const { page } = visualPage

    let blocked = true
    await page.route(`${REMOTE_IMAGE}*`, (route) => {
      if (blocked) return route.fulfill({ status: 403, contentType: 'text/html', body: '<html>blocked</html>' })
      // After the "fix", the host serves the image normally.
      return route.fulfill({
        status: 200,
        contentType: 'image/gif',
        // 1x1 transparent GIF.
        body: Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64'),
      })
    })
    await serveAuditProducts(page)

    await page.goto('/admin/inventory/image-audit', { waitUntil: 'domcontentloaded' })
    await page.getByRole('button', { name: 'ابدأ الفحص' }).click()

    const finding = page.getByText('كريم تجريبي محجوب')
    await expect(finding).toBeVisible({ timeout: 30000 })

    // The admin fixes the link elsewhere; the URL now displays. Do NOT press
    // "إعادة الفحص" — the queue must reconcile by itself on return.
    blocked = false
    await page.evaluate(() => {
      window.dispatchEvent(new Event('focus'))
      document.dispatchEvent(new Event('visibilitychange'))
    })

    await expect(finding).toHaveCount(0, { timeout: 15000 })
    await expect(page.getByText(/قابلة للعرض بنجاح/)).toBeVisible()
  })
})
