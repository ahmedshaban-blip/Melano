/* Animation lifecycle audit: which infinite animations keep running when their
 * section is off screen, and which are correctly suspended.
 *
 * Usage: LAB_URL=http://127.0.0.1:4180 node perf-lab/anim-lifecycle-lab.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://127.0.0.1:4180'
const OUT = path.resolve('perf-lab/out')
fs.mkdirSync(OUT, { recursive: true })

const VIEWS = [
  { name: 'desktop', viewport: { width: 1440, height: 900 }, mobile: false },
  { name: 'mobile', viewport: { width: 390, height: 844 }, mobile: true },
]

const UA_M = 'Mozilla/5.0 (Linux; Android 12; Pixel 5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Mobile Safari/537.36'
const UA_D = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36'

const SNAPSHOT = () => {
  const anims = document.getAnimations().map((a) => {
    const t = a.effect && a.effect.target
    const box = t && t.getBoundingClientRect ? t.getBoundingClientRect() : null
    return {
      name: a.animationName || a.constructor.name,
      state: a.playState,
      target: t ? `${t.tagName}.${String(t.className || '').slice(0, 40)}` : null,
      inViewport: box ? (box.bottom > 0 && box.top < innerHeight) : null,
      iterations: a.effect && a.effect.getTiming ? a.effect.getTiming().iterations : null,
      props: a.effect && a.effect.getKeyframes ? Object.keys(a.effect.getKeyframes()[0] || {}).filter((k) => k !== 'offset' && k !== 'computedOffset' && k !== 'easing') : null,
    }
  })
  const q = (s) => {
    const e = document.querySelector(s)
    if (!e) return null
    const cs = getComputedStyle(e)
    return { name: cs.animationName, play: cs.animationPlayState, iter: cs.animationIterationCount }
  }
  return {
    scrollY: Math.round(window.scrollY),
    height: document.documentElement.scrollHeight,
    heroClass: document.querySelector('.home-hero')?.className,
    brandsClass: document.querySelector('.home-brands')?.className,
    css: {
      bloom: q('.home-hero__gold-bloom'),
      skincare: q('.home-hero__atelier-frame--skincare'),
      fragrance: q('.home-hero__atelier-frame--fragrance'),
      marquee: q('.home-brands div'),
      pwaBtn: q('.pwa-install-banner .pwa-btn-install'),
      pwaArrow: q('.pwa-ios-arrow'),
      loader: q('.melano-loader'),
    },
    infinite: anims.filter((a) => a.state === 'running' && a.iterations === Infinity),
    runningOffscreen: anims.filter((a) => a.state === 'running' && a.inViewport === false),
    runningCount: anims.filter((a) => a.state === 'running').length,
    total: anims.length,
  }
}

const browser = await chromium.launch()
const report = {}
for (const v of VIEWS) {
  const context = await browser.newContext({
    viewport: v.viewport, deviceScaleFactor: v.mobile ? 3 : 1, isMobile: v.mobile, hasTouch: v.mobile,
    serviceWorkers: 'block', locale: 'ar-EG', userAgent: v.mobile ? UA_M : UA_D,
  })
  const page = await context.newPage()
  await page.goto(BASE + '/', { waitUntil: 'load', timeout: 60_000 })
  await page.waitForTimeout(7000)
  const top = await page.evaluate(SNAPSHOT)
  // scroll to the bottom and let observers settle
  await page.evaluate(async () => {
    const h = document.documentElement.scrollHeight
    for (let y = 0; y <= h; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)) }
    window.scrollTo(0, h)
  })
  await page.waitForTimeout(2500)
  const bottom = await page.evaluate(SNAPSHOT)
  // and to the very top again
  await page.evaluate(async () => { window.scrollTo(0, 0) })
  await page.waitForTimeout(1500)
  const backTop = await page.evaluate(SNAPSHOT)
  report[v.name] = { top, bottom, backTop }
  await context.close()

  const fmt = (s) => `running=${s.runningCount}/${s.total} infiniteRunning=${s.infinite.length} offscreenRunning=${s.runningOffscreen.length}`
  console.log(`\n== ${v.name} ==`)
  console.log(`  top     scrollY=${top.scrollY} ${fmt(top)}`)
  console.log(`    infinite: ${JSON.stringify(top.infinite.map((a) => `${a.name}@${a.target} inVP=${a.inViewport} props=${a.props}`))}`)
  console.log(`  bottom  scrollY=${bottom.scrollY} ${fmt(bottom)}`)
  console.log(`    infinite: ${JSON.stringify(bottom.infinite.map((a) => `${a.name}@${a.target} inVP=${a.inViewport} props=${a.props}`))}`)
  console.log(`    css: bloom=${JSON.stringify(bottom.css.bloom)} skincare=${JSON.stringify(bottom.css.skincare)} fragrance=${JSON.stringify(bottom.css.fragrance)} marquee=${JSON.stringify(bottom.css.marquee)}`)
  console.log(`    heroClass="${bottom.heroClass}" brandsClass="${bottom.brandsClass}"`)
}
await browser.close()
fs.writeFileSync(path.join(OUT, 'anim-lifecycle.json'), JSON.stringify(report, null, 2))
console.log('\nwrote', path.join(OUT, 'anim-lifecycle.json'))
