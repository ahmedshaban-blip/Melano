import { expect, test } from '@playwright/test'

/* The splash is HTML in index.html (paints with the first frame) and the route
   outlet mounts behind it, warming up while it is on screen. So the page IS
   present while the splash is up; what the splash gates is the reveal
   animation, and it shows at most once per session. */
const home = '.home-page'
const intro = '.melano-home-intro.is-active'

test('shows the HTML splash for its 750ms timeline, then removes it', async ({ page }) => {
  // Freeze Chromium's animation timeline before navigation so a busy parallel
  // run cannot finish this short first-paint animation before we observe it.
  const devtools = await page.context().newCDPSession(page)
  await devtools.send('Animation.enable')
  await devtools.send('Animation.setPlaybackRate', { playbackRate: 0 })

  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const splash = page.locator(intro)
  await expect(splash).toBeVisible()
  await expect(splash).toHaveCSS('animation-name', 'melano-splash-out')
  await expect(splash).toHaveCSS('animation-delay', '0.5s')
  await expect(splash).toHaveCSS('animation-duration', '0.25s')
  await expect(page.locator('.melano-home-intro__wordmark')).toHaveText('Melano')
  const rule = page.locator('.melano-home-intro__rule')
  await expect(rule).toBeAttached()
  await expect(rule).toHaveCSS('animation-name', 'melano-splash-rule')
  // The outlet warms up behind the splash instead of waiting for it.
  await expect(page.locator(home)).toBeAttached({ timeout: 10_000 })

  await devtools.send('Animation.setPlaybackRate', { playbackRate: 1 })
  await expect(page.locator('.melano-home-intro')).toHaveCount(0, { timeout: 10_000 })
})

test('does not show the splash again in the same session', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.melano-home-intro')).toHaveCount(0, { timeout: 10_000 })

  await page.goto('/collection')
  await page.goto('/')
  await expect(page.locator(intro)).toHaveCount(0)
})
