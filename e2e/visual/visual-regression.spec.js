import { expect, test, prepareVisualPage } from './visual-fixture.js'

const routes = [
  { name: 'home', path: '/', ready: '.home-page .product-card' },
  { name: 'account', path: '/account', ready: '.account-page' },
  { name: 'product-details', path: '/product/rose-serum', ready: '[data-testid="product-details-section"]' },
  { name: 'cart', path: '/cart', ready: '.shopping-cart-page' },
  { name: 'checkout-payment', path: '/checkout/payment', ready: '.payment-page' },
]

for (const route of routes) {
  test(`${route.name} visual baseline`, async ({ visualPage }) => {
    await prepareVisualPage(visualPage.page, route.path, route.ready)
    await expect(visualPage.page).toHaveScreenshot(`${route.name}.png`, { fullPage: true })
  })
}

test.describe('anonymous routes', () => {
  test.use({ authMode: 'anonymous' })

  test('login visual baseline', async ({ visualPage }) => {
    await prepareVisualPage(visualPage.page, '/login', '.login-page')
    await expect(visualPage.page).toHaveScreenshot('login.png', { fullPage: true })
  })
})

test.describe('admin routes', () => {
  test.use({ authMode: 'admin' })

  const adminRoutes = [
    { name: 'admin-dashboard', path: '/admin', ready: '.admin-layout-root' },
    { name: 'admin-orders', path: '/admin/orders', ready: '.admin-layout-root' },
  ]

  for (const route of adminRoutes) {
    test(`${route.name} visual baseline`, async ({ visualPage }) => {
      await prepareVisualPage(visualPage.page, route.path, route.ready)
      await expect(visualPage.page).toHaveScreenshot(`${route.name}.png`, { fullPage: true })
    })
  }
})
