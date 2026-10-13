import { expect, test } from '../visual/visual-fixture.js'

async function gotoStable(page, path, readySelector) {
  await page.goto(path, { waitUntil: 'domcontentloaded' })
  await expect(page.locator(readySelector).first()).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('.melano-loader')).toHaveCount(0, { timeout: 15_000 })
}

async function loginWithEmail(page) {
  await expect(page.locator('.login-page')).toBeVisible({ timeout: 15_000 })
  await page.getByLabel('عنوان البريد الإلكتروني').fill('sara@example.com')
  await page.locator('#login-password').fill('correct-password')
  await page.getByRole('button', { name: 'تسجيل الدخول', exact: true }).click()
}

test.describe('commerce workflow baselines', () => {
  test.describe('anonymous pending actions', () => {
    test.use({ authMode: 'anonymous' })

    test('resumes add-to-cart after email login and lands on the cart', async ({ visualPage }) => {
      const { page } = visualPage
      await gotoStable(page, '/product/rose-serum', '[data-testid="product-details-section"]')

      await page.getByRole('button', { name: /أضف إلى السلة/ }).click()
      const loginDialog = page.getByRole('dialog', { name: 'تسجيل الدخول مطلوب' })
      await expect(loginDialog).toBeVisible()
      await loginDialog.getByRole('button', { name: 'تسجيل الدخول' }).click()

      await loginWithEmail(page)
      await expect(page).toHaveURL(/\/cart$/)
      await expect(page.getByText('سيروم الورد الإيطالي').first()).toBeVisible()
      await expect(page.getByRole('link', { name: 'إتمام عملية الشراء' })).toBeVisible()
    })

    test('resumes add-to-wishlist after email login and lands on wishlist', async ({ visualPage }) => {
      const { page } = visualPage
      await gotoStable(page, '/product/rose-serum', '[data-testid="product-details-section"]')

      await page.getByRole('button', { name: /إضافة سيروم الورد الإيطالي إلى المفضلة/ }).click()
      const loginDialog = page.getByRole('dialog', { name: 'تسجيل الدخول مطلوب' })
      await expect(loginDialog).toBeVisible()
      await loginDialog.getByRole('button', { name: 'تسجيل الدخول' }).click()

      await loginWithEmail(page)
      await expect(page).toHaveURL(/\/wishlist$/)
      await expect(page.getByRole('heading', { name: 'قائمة المفضلة' })).toBeVisible()
      await expect(page.getByText('سيروم الورد الإيطالي').first()).toBeVisible()
    })

    test('resumes quick-buy after email login and reaches payment', async ({ visualPage }) => {
      const { page } = visualPage
      await gotoStable(page, '/product/rose-serum', '[data-testid="product-details-section"]')

      await page.getByRole('button', { name: 'شراء سريع' }).first().click()
      const loginDialog = page.getByRole('dialog', { name: 'تسجيل الدخول مطلوب' })
      await expect(loginDialog).toBeVisible()
      await loginDialog.getByRole('button', { name: 'تسجيل الدخول' }).click()

      await loginWithEmail(page)
      await expect(page).toHaveURL(/\/checkout\/payment\?quick_buy=/)
      await expect(page.getByRole('heading', { name: 'إتمام الدفع' })).toBeVisible()
      await expect(page.getByText(/شراء سريع/).first()).toBeVisible()
    })

    test('redirects direct checkout navigation to login while preserving quick-buy', async ({ visualPage }) => {
      const { page } = visualPage

      await page.goto('/checkout/payment?quick_buy=rose-serum', { waitUntil: 'domcontentloaded' })
      await expect(page).toHaveURL(/\/login\?returnTo=%2Fcheckout%2Fpayment%3Fquick_buy%3Drose-serum/)
      await loginWithEmail(page)

      await expect(page).toHaveURL(/\/checkout\/payment\?quick_buy=rose-serum/)
      await expect(page.getByRole('heading', { name: 'إتمام الدفع' })).toBeVisible()
      await expect(page.getByText(/شراء سريع/).first()).toBeVisible()
    })
  })

  test('reorders from account order tracking into the cart', async ({ visualPage }) => {
    const { page } = visualPage
    await gotoStable(page, '/account', '.account-page')

    await page.getByRole('button', { name: 'التفاصيل' }).first().click()
    await expect(page.getByRole('dialog', { name: /تتبع الطلب/ })).toBeVisible()
    await page.getByRole('button', { name: /إعادة طلب الشحنة/ }).click()

    await expect(page).toHaveURL(/\/cart$/)
    await expect(page.getByText('سيروم الورد الإيطالي').first()).toBeVisible()
  })

  test.describe('admin workflows', () => {
    test.use({ authMode: 'admin' })

    test('opens order details from admin activity', async ({ visualPage }) => {
      const { page } = visualPage
      await gotoStable(page, '/admin', '.admin-layout-root')

      await page.getByRole('button', { name: 'عرض السجل الكامل' }).click()
      await expect(page.getByRole('heading', { name: 'سجل الأنشطة والإشعارات' })).toBeVisible()
      await page.getByText('طلب جديد').last().click()

      await expect(page.getByRole('heading', { name: /تفاصيل الطلب/ })).toBeVisible({ timeout: 15_000 })
      await expect(page.getByText('التفاصيل المالية')).toBeVisible()
      await expect(page.locator('.product-drawer-container').getByText('الإجمالي')).toBeVisible()
    })

    test('updates admin order status while keeping financial totals visible', async ({ visualPage }) => {
      const { page } = visualPage
      await gotoStable(page, '/admin/orders', '.admin-layout-root')

      const statusSelect = page.locator('select.status-dropdown-badge').first()
      await expect(statusSelect).toBeVisible()
      await statusSelect.selectOption('shipped')
      await expect(statusSelect).toHaveValue('shipped')

      await page.getByRole('button', { name: 'عرض التفاصيل' }).first().click()
      await expect(page.getByRole('heading', { name: 'تفاصيل الطلب' })).toBeVisible()
      await expect(page.getByText('التفاصيل المالية')).toBeVisible()
      await expect(page.getByText('المجموع الفرعي')).toBeVisible()
      await expect(page.locator('.product-drawer-container').getByText('الإجمالي')).toBeVisible()
    })
  })
})
