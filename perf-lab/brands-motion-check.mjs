/* One-off verification for the brand-strip motion policy.
 *
 * Checks the two motion branches and the visibility gate on the real page:
 *   normal       -> 40s cycle, running while visible
 *   reduce       -> 120s cycle, still running while visible (deliberate exception)
 *   both         -> paused when the strip is off screen, and resumes
 *
 * Usage: node perf-lab/brands-motion-check.mjs
 */
import { chromium } from 'playwright'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:5173'

const read = () => {
  const sec = document.querySelector('.home-brands')
  const track = sec?.querySelector('div')
  if (!track) return null
  const cs = getComputedStyle(track)
  return {
    inView: sec.classList.contains('home-brands--in-view'),
    name: cs.animationName,
    duration: cs.animationDuration,
    iteration: cs.animationIterationCount,
    playState: cs.animationPlayState,
    transform: cs.transform,
  }
}

const browser = await chromium.launch()
const results = []

for (const reducedMotion of ['no-preference', 'reduce']) {
  const context = await browser.newContext({ reducedMotion })
  const page = await context.newPage()
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60_000 })
  await page.waitForSelector('.home-brands div', { timeout: 30_000 })

  // Visible — the section mounts after the deferred home sections resolve, so
  // wait for the observer's class instead of assuming the first scroll landed.
  const becomeVisible = async () => {
    await page.evaluate(() => document.querySelector('.home-brands').scrollIntoView({ block: 'center' }))
    await page
      .waitForFunction(() => document.querySelector('.home-brands')?.classList.contains('home-brands--in-view'), null, { timeout: 5000 })
      .catch(() => {})
    await page.waitForTimeout(400)
  }

  await becomeVisible()
  const a = await page.evaluate(read)
  await page.waitForTimeout(800)
  const b = await page.evaluate(read)

  // Far away (above the strip)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(600)
  const off = await page.evaluate(read)
  const offAfter = await page.evaluate(read)

  // Back to the strip
  await becomeVisible()
  const resumed = await page.evaluate(read)

  const x = (t) => Number((t.match(/matrix\(([^)]+)\)/)?.[1].split(',')[4]) ?? 0)

  results.push({
    reducedMotion,
    duration: a.duration,
    iteration: a.iteration,
    playStateVisible: a.playState,
    pxPerSecond: +((Math.abs(x(b.transform) - x(a.transform))) / 0.8).toFixed(1),
    inViewClass: a.inView,
    playStateOffscreen: off.playState,
    offscreenFrozen: off.transform === offAfter.transform,
    playStateResumed: resumed.playState,
    resumedClass: resumed.inView,
  })

  await context.close()
}

await browser.close()
console.table(results)

const fails = []
for (const r of results) {
  const expectedDuration = r.reducedMotion === 'reduce' ? '120s' : '40s'
  if (r.duration !== expectedDuration) fails.push(`${r.reducedMotion}: duration ${r.duration} != ${expectedDuration}`)
  if (r.iteration !== 'infinite') fails.push(`${r.reducedMotion}: iteration ${r.iteration}`)
  if (r.playStateVisible !== 'running') fails.push(`${r.reducedMotion}: not running while visible`)
  if (r.pxPerSecond <= 0) fails.push(`${r.reducedMotion}: not moving`)
  if (r.playStateOffscreen !== 'paused') fails.push(`${r.reducedMotion}: not paused off screen`)
  if (!r.offscreenFrozen) fails.push(`${r.reducedMotion}: transform still advancing off screen`)
  if (r.playStateResumed !== 'running') fails.push(`${r.reducedMotion}: did not resume`)
}

if (fails.length) {
  console.log('\nFAIL')
  for (const f of fails) console.log('  - ' + f)
  process.exitCode = 1
} else {
  console.log('\nPASS — both motion branches and the visibility gate behave as specified')
}
