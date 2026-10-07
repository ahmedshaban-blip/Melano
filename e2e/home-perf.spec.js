import { expect, test } from '@playwright/test'

/* Performance budget for the homepage's first appearance
 * (docs/HOME_PERF_PLAN.md: LCP < 2.5s, TBT proxy Layout < 600ms on a slow phone).
 *
 * Budgets are only meaningful on a production build: the default webServer runs
 * `vite dev` (StrictMode double mounts, unbundled modules), which roughly doubles
 * the work. So this spec is opt-in. Run it against `vite preview`:
 *
 *   npm run build
 *   npm run preview -- --host 127.0.0.1 --port 4173
 *   $env:PERF_BUDGET='1'; npx playwright test e2e/home-perf.spec.js
 *
 * (with the preview server already up, `reuseExistingServer` picks it up). */
test.skip(!process.env.PERF_BUDGET, 'Set PERF_BUDGET=1 and run against a production preview build.')

test('home first appearance stays inside budget at 4x CPU throttle', async ({ browser, browserName }) => {
  test.skip(browserName !== 'chromium', 'CPU throttling and Performance metrics need CDP.')

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    serviceWorkers: 'block',
  })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await cdp.send('Performance.enable')

  const startedAt = Date.now()
  await page.goto('/')
  await page.waitForSelector('.home-hero__content h1')
  const firstAppearance = Date.now() - startedAt

  await page.waitForFunction(() => !document.querySelector('.melano-home-intro'), null, { timeout: 8_000 })
  const splashGone = Date.now() - startedAt

  const { metrics } = await cdp.send('Performance.getMetrics')
  const byName = Object.fromEntries(metrics.map(({ name, value }) => [name, value]))
  const layoutMs = byName.LayoutDuration * 1000

  console.log({ firstAppearance, splashGone, layoutMs })

  expect(splashGone).toBeLessThan(1800)
  expect(layoutMs).toBeLessThan(600)

  await context.close()
})
