import { expect, test as base } from '@playwright/test'
import {
  FIXED_NOW,
  adminUser,
  cartRows,
  customer,
  customerUser,
  notifications,
  orders,
  products,
  settings,
} from './visual-data.js'

function base64Url(value) {
  return Buffer.from(JSON.stringify(value)).toString('base64url')
}

function sessionFor(user) {
  const expiresAt = Math.floor(Date.parse('2030-01-01T00:00:00.000Z') / 1000)
  const accessToken = `${base64Url({ alg: 'none', typ: 'JWT' })}.${base64Url({ sub: user.id, role: 'authenticated', exp: expiresAt })}.visual-test`
  return {
    access_token: accessToken,
    refresh_token: 'visual-refresh-token',
    expires_at: expiresAt,
    expires_in: 3600,
    token_type: 'bearer',
    user,
  }
}

function rowsForTable(table) {
  if (table === 'products') return products
  if (table === 'cart') return cartRows
  if (table === 'customers') return [customer]
  if (table === 'orders') return orders
  if (table === 'order_items') return orders.flatMap((order) => order.order_items)
  if (table === 'settings') return settings
  if (table === 'notifications') return notifications
  if (table === 'wishlist_items' || table === 'product_availability_requests') return []
  return null
}

function mutableRowsForTable(table, state) {
  if (table === 'products') return state.products
  if (table === 'cart') return state.cartRows
  if (table === 'customers') return state.customers
  if (table === 'orders') return state.orders
  if (table === 'order_items') return state.orders.flatMap((order) => order.order_items)
  if (table === 'settings') return state.settings
  if (table === 'notifications') return state.notifications
  if (table === 'wishlist_items') return state.wishlistItems
  if (table === 'product_availability_requests') return []
  return null
}

function filterRows(table, rows, url) {
  const idFilter = url.searchParams.get('id')
  if (idFilter?.startsWith('eq.')) rows = rows.filter((row) => row.id === idFilter.slice(3))
  const statusFilter = url.searchParams.get('status')
  if (statusFilter?.startsWith('eq.')) rows = rows.filter((row) => row.status === statusFilter.slice(3))
  const keyFilter = url.searchParams.get('key')
  if (keyFilter?.startsWith('eq.')) rows = rows.filter((row) => row.key === keyFilter.slice(3))
  if (keyFilter?.startsWith('in.(')) {
    const keys = keyFilter.slice(4, -1).split(',')
    rows = rows.filter((row) => keys.includes(row.key))
  }
  if (table === 'customers') {
    rows = rows.map((row) => ({ ...row, orders }))
  }
  return rows
}

async function installDeterministicBrowser(page, authMode) {
  const user = authMode === 'admin' ? adminUser : customerUser
  const session = authMode === 'anonymous' ? null : sessionFor(user)
  await page.addInitScript(
    ({ fixedNow, sessionValue }) => {
      const NativeDate = Date
      const now = NativeDate.parse(fixedNow)
      class FixedDate extends NativeDate {
        constructor(...args) {
          super(...(args.length ? args : [now]))
        }
        static now() {
          return now
        }
      }
      FixedDate.parse = NativeDate.parse
      FixedDate.UTC = NativeDate.UTC
      window.Date = FixedDate
      Math.random = () => 0.42
      sessionStorage.setItem('melano:home-intro-seen', '1')
      localStorage.setItem('melano_pwa_installed', String(now))

      const nativeGetItem = Storage.prototype.getItem
      Storage.prototype.getItem = function getItem(key) {
        if (sessionValue && /^sb-.+-auth-token$/.test(key)) return JSON.stringify(sessionValue)
        return nativeGetItem.call(this, key)
      }
    },
    { fixedNow: FIXED_NOW, sessionValue: session }
  )
}

async function mockSupabase(page, authMode, unmockedRequests) {
  let user = authMode === 'admin' ? adminUser : customerUser
  let isAuthenticated = authMode !== 'anonymous'
  const state = {
    products: structuredClone(products),
    cartRows: structuredClone(cartRows),
    customers: [structuredClone(customer)],
    orders: structuredClone(orders),
    settings: structuredClone(settings),
    notifications: structuredClone(notifications),
    wishlistItems: [],
  }

  await page.routeWebSocket(/wss:\/\/[^/]+\.supabase\.co\/.*/, async (webSocket) => {
    await webSocket.close({ code: 1000, reason: 'Blocked by visual regression fixture' })
  })

  await page.route(/https:\/\/[^/]+\.supabase\.co\/.*/, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const headers = { 'access-control-allow-origin': '*', 'content-type': 'application/json' }

    if (url.pathname === '/auth/v1/user') {
      if (!isAuthenticated) {
        await route.fulfill({ status: 401, headers, body: JSON.stringify({ message: 'Auth session missing!' }) })
      } else {
        await route.fulfill({ status: 200, headers, body: JSON.stringify(user) })
      }
      return
    }

    if (url.pathname === '/auth/v1/token') {
      isAuthenticated = true
      user = customerUser
      await route.fulfill({ status: 200, headers, body: JSON.stringify(sessionFor(user)) })
      return
    }

    if (url.pathname === '/rest/v1/rpc/place_storefront_order' && request.method() === 'POST') {
      const payload = request.postDataJSON()
      const orderItems = (payload.p_items || []).map((item, index) => {
        const product = state.products.find((row) => row.id === item.product_id) || state.products[0]
        return {
          id: `created-item-${index + 1}`,
          product_id: product.id,
          product_name: product.title,
          quantity: item.quantity || 1,
          unit_price: product.price,
          image_url: product.image_urls?.[0] || null,
        }
      })
      const subtotal = orderItems.reduce((sum, item) => sum + item.quantity * item.unit_price, 0)
      const shippingFee = 50
      const codFee = payload.p_payment_method === 'cash' ? 15 : 0
      const createdOrder = {
        id: 'order-created',
        order_number: 'MLN-2099',
        customer_id: payload.p_customer_id || customer.id,
        status: 'new',
        payment_method: payload.p_payment_method || 'cash',
        shipping_address: payload.p_shipping_address,
        total_amount: subtotal + shippingFee + codFee,
        shipping_fee: shippingFee,
        cod_fee: codFee,
        discount_amount: 0,
        placed_at: FIXED_NOW,
        created_at: FIXED_NOW,
        customers: state.customers[0],
        order_items: orderItems,
      }
      state.orders.unshift(createdOrder)
      await route.fulfill({ status: 200, headers, body: JSON.stringify(createdOrder) })
      return
    }

    const restMatch = url.pathname.match(/^\/rest\/v1\/([^/]+)$/)
    if (restMatch && request.method() === 'POST') {
      const table = restMatch[1]
      const wantsObject = request.headers().accept?.includes('application/vnd.pgrst.object+json')
      if (table === 'cart') {
        const payload = request.postDataJSON()
        const product = state.products.find((row) => row.id === payload.product_id) || state.products[0]
        const existing = state.cartRows.find((row) => row.user_id === payload.user_id && row.product_id === payload.product_id)
        const row = existing || {
          id: `cart-${state.cartRows.length + 1}`,
          user_id: payload.user_id,
          product_id: payload.product_id,
          quantity: payload.quantity || 1,
          selected: payload.selected ?? true,
          created_at: FIXED_NOW,
          products: product,
        }
        if (!existing) state.cartRows.unshift(row)
        await route.fulfill({ status: 201, headers, body: JSON.stringify(wantsObject ? row : [row]) })
        return
      }
      if (table === 'wishlist_items') {
        const payload = request.postDataJSON()
        const product = state.products.find((row) => row.id === payload.product_id) || state.products[0]
        const row = {
          id: `wishlist-${state.wishlistItems.length + 1}`,
          user_id: payload.user_id,
          product_id: payload.product_id,
          created_at: FIXED_NOW,
          products: product,
        }
        state.wishlistItems.unshift(row)
        await route.fulfill({ status: 201, headers, body: JSON.stringify(wantsObject ? row : [row]) })
        return
      }
    }

    if (restMatch && request.method() === 'PATCH') {
      const table = restMatch[1]
      const payload = request.postDataJSON()
      const idFilter = url.searchParams.get('id')
      const id = idFilter?.startsWith('eq.') ? idFilter.slice(3) : null
      if (table === 'orders' && id) {
        state.orders = state.orders.map((order) => (order.id === id ? { ...order, ...payload } : order))
        await route.fulfill({ status: 204, headers, body: '' })
        return
      }
      if (table === 'notifications') {
        const activityFilter = url.searchParams.get('activity_id')
        const activityId = activityFilter?.startsWith('eq.') ? activityFilter.slice(3) : null
        state.notifications = state.notifications.map((notification) => (
          !activityId || notification.activity_id === activityId ? { ...notification, ...payload } : notification
        ))
        await route.fulfill({ status: 204, headers, body: '' })
        return
      }
      if (table === 'cart' && id) {
        state.cartRows = state.cartRows.map((row) => (row.id === id ? { ...row, ...payload } : row))
        const row = state.cartRows.find((item) => item.id === id)
        const wantsObject = request.headers().accept?.includes('application/vnd.pgrst.object+json')
        await route.fulfill({ status: 200, headers, body: JSON.stringify(wantsObject ? (row ?? null) : (row ? [row] : [])) })
        return
      }
    }

    if (restMatch && request.method() === 'DELETE') {
      const table = restMatch[1]
      if (table === 'wishlist_items') {
        const productFilter = url.searchParams.get('product_id')
        const productId = productFilter?.startsWith('eq.') ? productFilter.slice(3) : null
        state.wishlistItems = productId ? state.wishlistItems.filter((row) => row.product_id !== productId) : []
        await route.fulfill({ status: 204, headers, body: '' })
        return
      }
      if (table === 'cart') {
        const idFilter = url.searchParams.get('id')
        const id = idFilter?.startsWith('eq.') ? idFilter.slice(3) : null
        state.cartRows = id ? state.cartRows.filter((row) => row.id !== id) : []
        await route.fulfill({ status: 204, headers, body: '' })
        return
      }
    }

    if (restMatch && ['GET', 'HEAD'].includes(request.method())) {
      const table = restMatch[1]
      const sourceRows = mutableRowsForTable(table, state) ?? rowsForTable(table)
      if (sourceRows) {
        const rows = filterRows(table, [...sourceRows], url)
        const responseHeaders = { ...headers, 'content-range': `0-${Math.max(rows.length - 1, 0)}/${rows.length}` }
        if (request.method() === 'HEAD') {
          await route.fulfill({ status: 200, headers: responseHeaders, body: '' })
          return
        }
        const wantsObject = request.headers().accept?.includes('application/vnd.pgrst.object+json')
        await route.fulfill({
          status: 200,
          headers: responseHeaders,
          body: JSON.stringify(wantsObject ? (rows[0] ?? null) : rows),
        })
        return
      }
    }

    unmockedRequests.push(`${request.method()} ${url.pathname}${url.search}`)
    await route.abort('blockedbyclient')
  })
}

export const test = base.extend({
  authMode: ['customer', { option: true }],
  visualPage: async ({ page, authMode }, use) => {
    const unmockedRequests = []
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    await installDeterministicBrowser(page, authMode)
    await mockSupabase(page, authMode, unmockedRequests)
    await use({ page, unmockedRequests })
    expect(unmockedRequests, `Unmocked Supabase requests:\n${unmockedRequests.join('\n')}`).toEqual([])
  },
})

export async function prepareVisualPage(page, path, readySelector) {
  await page.goto(path, { waitUntil: 'domcontentloaded' })
  await page.addStyleTag({
    content: `
    *, *::before, *::after {
      animation-delay: 0s !important;
      animation-duration: 0s !important;
      caret-color: transparent !important;
      scroll-behavior: auto !important;
      transition-delay: 0s !important;
      transition-duration: 0s !important;
    }
  `,
  })
  await expect(page.locator(readySelector).first()).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('.melano-loader')).toHaveCount(0, { timeout: 15_000 })
  await page.evaluate(async () => {
    await document.fonts.ready
    const pageHeight = document.documentElement.scrollHeight
    for (let y = 0; y < pageHeight; y += Math.max(window.innerHeight * 0.75, 300)) {
      window.scrollTo(0, y)
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    }
    window.scrollTo(0, pageHeight)
    const images = [...document.images]
    await Promise.all(
      images.map((image) =>
        image.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              image.addEventListener('load', resolve, { once: true })
              image.addEventListener('error', resolve, { once: true })
            })
      )
    )
    await Promise.all(
      images.map((image) => (typeof image.decode === 'function' ? image.decode().catch(() => {}) : Promise.resolve()))
    )
    window.scrollTo(0, 0)
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  })
  await page.waitForTimeout(300)
}

export { expect }
