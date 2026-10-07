/* Measures the metric difference between each first-screen webfont and the local
 * fallback face, so the metric-compatible @font-face can use real numbers instead
 * of guesses.
 *
 * Method: for a sample of Arabic strings, measure the advance width in the webfont
 * and in the local fallback on the same canvas context. size-adjust is the ratio
 * that makes the fallback occupy the same width. Ascent/descent overrides come
 * from the fontBoundingBox* metrics of each face, expressed as a percentage of the
 * em box the browser would use for the fallback.
 *
 * Usage: LAB_URL=http://localhost:4174 node perf-lab/font-metrics.mjs
 */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'

const BASE = process.env.LAB_URL || 'http://localhost:4174'
const OUT = path.resolve('perf-lab/out')

const SAMPLES = [
  'إعادة تعريف الأناقة',
  'اكتشفي الجمال عالي الأداء المصمم للذوق الرفيع',
  'تسوقي المجموعة الآن',
  'المنتجات الأكثر مبيعاً',
  'شيجلام فيكتوريا سيكريت باث اند بودي',
  '0123456789',
  'SAR 199.00',
]

const browser = await chromium.launch()
const page = await browser.newPage()
await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' })
await page.waitForTimeout(9000)

const result = await page.evaluate(async (samples) => {
  const families = await Promise.all([
    document.fonts.load('700 36px "IBM Plex Sans Arabic"'),
    document.fonts.load('600 36px "IBM Plex Sans Arabic"'),
    document.fonts.load('400 16px "Tajawal"'),
    document.fonts.load('700 16px "Tajawal"'),
    document.fonts.load('400 16px "Noto Sans Arabic"'),
    document.fonts.load('400 16px Inter'),
    document.fonts.load('600 24px "Playfair Display"'),
  ]).catch(() => [])

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  const measure = (font, text) => {
    ctx.font = font
    const m = ctx.measureText(text)
    return {
      width: m.width,
      asc: m.fontBoundingBoxAscent,
      desc: m.fontBoundingBoxDescent,
    }
  }

  const faces = [
    { label: 'IBM Plex Sans Arabic 700', font: '700 36px', family: '"IBM Plex Sans Arabic"', fallback: 'Arial' },
    { label: 'IBM Plex Sans Arabic 600', font: '600 36px', family: '"IBM Plex Sans Arabic"', fallback: 'Arial' },
    { label: 'Tajawal 400', font: '400 16px', family: '"Tajawal"', fallback: 'Arial' },
    { label: 'Tajawal 700', font: '700 16px', family: '"Tajawal"', fallback: 'Arial' },
    { label: 'Inter 400', font: '400 16px', family: 'Inter', fallback: 'Arial' },
    { label: 'Playfair Display 600', font: '600 24px', family: '"Playfair Display"', fallback: 'Georgia' },
  ]

  const out = []
  for (const f of faces) {
    let wf = 0
    let fb = 0
    for (const s of samples) {
      wf += measure(`${f.font} ${f.family}`, s).width
      fb += measure(`${f.font} ${f.fallback}`, s).width
    }
    const mb = measure(`${f.font} ${f.family}`, 'Hg')
    const fbm = measure(`${f.font} ${f.fallback}`, 'Hg')
    out.push({
      label: f.label,
      family: f.family,
      fallback: f.fallback,
      widthWebfont: +wf.toFixed(2),
      widthFallback: +fb.toFixed(2),
      sizeAdjustPct: +((wf / fb) * 100).toFixed(2),
      webfontAscent: +mb.asc.toFixed(2),
      webfontDescent: +mb.desc.toFixed(2),
      fallbackAscent: +fbm.asc.toFixed(2),
      fallbackDescent: +fbm.desc.toFixed(2),
      ascentOverridePct: +(((mb.asc / fbm.asc) * 100) * (wf / fb)).toFixed(2),
      descentOverridePct: +(((mb.desc / fbm.desc) * 100) * (wf / fb)).toFixed(2),
      sumWidthsEqual: Math.abs(1 - wf / fb) < 0.002,
    })
  }
  return { out, facesLoaded: families.length }
}, SAMPLES)

console.log('\n==== webfont vs local fallback metrics ====')
console.log('(size-adjust = webfont width / fallback width, so the fallback paints at the same width)')
for (const r of result.out) {
  console.log(`\n  ${r.label}`)
  console.log(`    webfont ${r.widthWebfont}px   fallback(${r.fallback}) ${r.widthFallback}px`)
  console.log(`    size-adjust        ${r.sizeAdjustPct}%`)
  console.log(`    ascent-override    ${r.ascentOverridePct}%   (webfont ${r.webfontAscent} / fallback ${r.fallbackAscent})`)
  console.log(`    descent-override   ${r.descentOverridePct}%   (webfont ${r.webfontDescent} / fallback ${r.fallbackDescent})`)
}
fs.writeFileSync(path.join(OUT, 'font-metrics.json'), JSON.stringify(result, null, 2))
console.log('\nwrote', path.join(OUT, 'font-metrics.json'))
await browser.close()
