import { expect, test } from '@playwright/test'

/* The splash is HTML in index.html (paints with the first frame) and the route
   outlet mounts behind it, warming up while it is on screen. So the page IS
   present while the splash is up; what the splash gates is the reveal
   animation, and it shows at most once per session. */
const home = '.home-page'
const intro = '.melano-home-intro.is-active'

test('shows the HTML splash on a cold load, then removes it after the fade', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator(intro)).toBeVisible()
  await expect(page.locator('.melano-home-intro__wordmark')).toBeVisible()
  await expect(page.locator('.melano-home-intro__rule')).toBeVisible()
  // The outlet warms up behind the splash instead of waiting for it.
  await expect(page.locator(home)).toBeAttached({ timeout: 10_000 })
  await expect(page.locator('.melano-home-intro')).toHaveCount(0, { timeout: 10_000 })
})

test('does not show the splash again in the same session', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.melano-home-intro')).toHaveCount(0, { timeout: 10_000 })

  await page.goto('/collection')
  await page.goto('/')
  await expect(page.locator(intro)).toHaveCount(0)
})
