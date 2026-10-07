/* One-off: fix the constant rename fallout and update the two test files for the
 * new intro/delay semantics. node perf-lab/_fix-tests.mjs
 */
import fs from 'node:fs'

const readRaw = (p) => fs.readFileSync(p, 'utf8')
const readLF = (p) => readRaw(p).replace(/\r\n/g, '\n')
const writeLF = (p, s) => fs.writeFileSync(p, readRaw(p).includes('\r\n') ? s.replace(/\n/g, '\r\n') : s)

const replaceOnce = (file, from, to, label) => {
  const src = readLF(file)
  const count = src.split(from).length - 1
  if (count !== 1) throw new Error(`${label}: anchor found ${count} times in ${file} (expected 1)`)
  writeLF(file, src.replace(from, to))
  console.log(`ok  ${label}`)
}

// 1. The rename left three call sites pointing at a name that no longer exists.
{
  const file = 'src/components/common/PWAInstallBanner.jsx'
  const src = readLF(file)
  const fixed = src.split('SHOW_DELAY_AFTER_ENTRANCE_MS').join('ENTRANCE_SETTLE_MS')
  if (fixed === src) throw new Error('PWAInstallBanner: no SHOW_DELAY_AFTER_ENTRANCE_MS to replace')
  writeLF(file, fixed)
  console.log('ok  PWAInstallBanner: call sites use ENTRANCE_SETTLE_MS')
}

// 2. The banner test asserts the old 1000ms show delay. The delay is now
//    deliberate (it waits out the hero entrance), so the constant moves and the
//    comment explains why rather than the assertions being weakened.
replaceOnce(
  'src/components/common/PWAInstallBanner.test.jsx',
  `const SHOW_DELAY_MS = 1000
const RECHECK_INSTALL_STATE_DELAY_MS = 1500`,
  `// Kept in sync with the component on purpose: it is a real product decision
// (the banner waits out the homepage entrance so it is not painting a fixed
// overlay on the frames the hero animates on), not an implementation detail.
const SHOW_DELAY_MS = 2600
const RECHECK_INSTALL_STATE_DELAY_MS = 1500`,
  'PWAInstallBanner.test: assert the current show delay',
)

// 3. The intro is now once per session, so the flag has to be cleared between
//    tests or the intro is legitimately skipped.
replaceOnce(
  'src/app/RootLayout.test.jsx',
  `beforeEach(() => {
  window.history.replaceState({ idx: 0 }, '', '/')
  forceRevealGateOpen()
  resetRevealGate()
})`,
  `beforeEach(() => {
  window.history.replaceState({ idx: 0 }, '', '/')
  // The splash is shown at most once per session, and a completed intro records
  // that in sessionStorage. Without this reset a later test would start with the
  // splash already marked as seen.
  window.sessionStorage.clear()
  forceRevealGateOpen()
  resetRevealGate()
})`,
  'RootLayout.test: reset the once-per-session intro flag',
)
