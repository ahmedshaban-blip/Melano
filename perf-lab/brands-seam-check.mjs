/* Seamless-loop check for the brand strip.
 *
 * The strip must read as one continuous band: no blank stretch, no jump at the
 * loop point. Both are geometry facts, so they are measured rather than eyeballed:
 *
 *   1. Coverage - at every phase of the cycle the track must still span the
 *      section box. A directional bug (or too few copies) shows up here as
 *      `left > 0` or `right < width`.
 *   2. Seam - the logos visible at the end of a cycle must be the same sequence
 *      as at the start, so the restart is invisible. With identical copies and a
 *      shift of exactly one copy, the two sequences are equal by construction;
 *      this proves the shift really equals one copy.
 *   3. Gaps - the inline gap between neighbours stays constant everywhere,
 *      including across the copy boundary, so the strip cannot "open up".
 *
 * Usage: LAB_URL=http://127.0.0.1:5173 node perf-lab/brands-seam-check.mjs
 */
import { chromium } from 'playwright'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:5173'
const WIDTH = Number(process.env.LAB_WIDTH || 1440)

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: WIDTH, height: 900 } })
await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60_000 })
await page.waitForSelector('.home-brands div span', { timeout: 30_000 })

const report = await page.evaluate(async () => {
  const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()))
  const sec = document.querySelector('.home-brands')
  sec.scrollIntoView({ block: 'center' })
  await nextFrame()
  await waitForClass()

  function waitForClass() {
    return new Promise((resolve) => {
      if (sec.classList.contains('home-brands--in-view')) return resolve()
      const io = new MutationObserver(() => {
        if (sec.classList.contains('home-brands--in-view')) {
          io.disconnect()
          resolve()
        }
      })
      io.observe(sec, { attributes: true, attributeFilter: ['class'] })
      setTimeout(() => { io.disconnect(); resolve() }, 5000)
    })
  }

  const track = sec.querySelector('div')
  const anim = track.getAnimations()[0]
  if (!anim) return { error: 'no animation on the track' }
  const duration = anim.effect.getTiming().duration

  // `content-visibility: auto` means the box is only laid out once it is near
  // the viewport, and a `currentTime` write reaches the compositor a frame
  // later. Settle both before sampling, or phase 0 reads a stale rect.
  await nextFrame()
  await nextFrame()
  anim.pause()
  anim.currentTime = 0
  await nextFrame()
  await nextFrame()
  const secRect = sec.getBoundingClientRect()

  // Phase sweep. The meaningful test is not the track's border box (a fractional
  // 9584.3 px box in RTL can round its edge by ~1 px) but the widest stretch of
  // the section with no logo over it. The design gap between two logos is 96 px,
  // so any run above ~98 px is a visible hole.
  const coverage = []
  const PHASES = 48
  for (let i = 0; i < PHASES; i += 1) {
    anim.currentTime = (duration * i) / PHASES
    await nextFrame()
    const spans = [...track.children]
      .map((c) => c.getBoundingClientRect())
      .filter((r) => r.right > secRect.left && r.left < secRect.right)
      .sort((a, b) => a.left - b.left)

    let cursor = secRect.left
    let widestHole = 0
    for (const r of spans) {
      if (r.left > cursor) widestHole = Math.max(widestHole, r.left - cursor)
      cursor = Math.max(cursor, r.right)
    }
    widestHole = Math.max(widestHole, secRect.right - cursor)

    coverage.push({ phase: +(i / PHASES).toFixed(3), widestHole: +widestHole.toFixed(1) })
  }

  // Visible logo sequence at the loop point and at the start.
  const visibleText = async () => {
    await nextFrame()
    const left = secRect.left
    const right = secRect.right
    return [...track.children]
      .filter((c) => {
        const r = c.getBoundingClientRect()
        return r.right > left + 1 && r.left < right - 1
      })
      .map((c) => c.textContent)
  }

  anim.currentTime = 0
  const atStart = await visibleText()
  anim.currentTime = duration
  const atEnd = await visibleText()

  // Neighbour gaps for every pair, including across each copy boundary.
  anim.currentTime = 0
  await nextFrame()
  const rects = [...track.children].map((c) => c.getBoundingClientRect())
  const gaps = rects.slice(1).map((r, i) => +(rects[i].left - r.right).toFixed(1))

  const trackRect = track.getBoundingClientRect()
  anim.play()

  return {
    duration,
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    viewport: { w: secRect.width, h: secRect.height },
    trackWidth: +trackRect.width.toFixed(1),
    copyWidth: +(trackRect.width / 4).toFixed(1),
    spanCount: track.children.length,
    widestHoleAcrossCycle: +Math.max(...coverage.map((c) => c.widestHole)).toFixed(1),
    designGap: Math.max(...gaps),
    phasesWithHole: coverage.filter((c) => c.widestHole > Math.max(...gaps) + 2).length,
    startSequence: atStart,
    endSequence: atEnd,
    sequenceMatches: atStart.join('|') === atEnd.join('|'),
    uniqueGaps: [...new Set(gaps)],
  }
})

await browser.close()

const { startSequence, endSequence, ...shown } = report
console.log(JSON.stringify(shown, null, 2))
console.log('\nstart:', startSequence?.join(' / '))
console.log('end  :', endSequence?.join(' / '))

const fails = []
if (report.error) fails.push(report.error)
if (report.phasesWithHole > 0) fails.push(`${report.phasesWithHole}/48 phases show a hole wider than the design gap (${report.widestHoleAcrossCycle}px)`)
if (report.sequenceMatches !== true) fails.push('the logo sequence at the loop point differs from the start')
if (report.uniqueGaps?.length !== 1) fails.push(`uneven gaps: ${report.uniqueGaps?.join(', ')}`)

if (fails.length) {
  console.log('\nFAIL')
  for (const f of fails) console.log('  - ' + f)
  process.exitCode = 1
} else {
  console.log('\nPASS — no hole wider than the design gap at any phase, identical loop point, uniform gaps')
}
