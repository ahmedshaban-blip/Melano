import { expect, test } from '@playwright/test'

const home = '.home-page'
const intro = '.melano-home-intro'

test('reveals the cold-loaded home route only after the Melano intro exits', async ({ page }) => {
  await page.addInitScript(() => {
    window.__melanoSequence = []
    window.__recordMelanoSequence = () => {
      const next = {
        home: Boolean(document.querySelector('.home-page')),
        intro: Boolean(document.querySelector('.melano-home-intro')),
      }
      const previous = window.__melanoSequence.at(-1)
      if (!previous || previous.home !== next.home || previous.intro !== next.intro) window.__melanoSequence.push(next)
    }
    new MutationObserver(window.__recordMelanoSequence).observe(document, { childList: true, subtree: true })
  })

  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator(intro)).toBeVisible()
  await expect(page.locator('.melano-home-intro__wordmark')).toBeVisible()
  await expect(page.locator('.melano-home-intro__rule')).toBeVisible()
  await expect(page.locator(home)).toBeVisible({ timeout: 3_000 })
  await expect(page.locator(intro)).toHaveCount(0)

  const sequence = await page.evaluate(() => window.__melanoSequence)
  expect(sequence.some(({ home: isHome, intro: isIntro }) => !isHome && isIntro)).toBe(true)
  expect(sequence.some(({ home: isHome, intro: isIntro }) => isHome && isIntro)).toBe(false)
})
