/* One-off: fix the lint regressions the patch run introduced, plus the
 * never-assigned timer it renamed. node perf-lab/_fix-lint.mjs
 */
import fs from 'node:fs'

const read = (p) => fs.readFileSync(p, 'utf8')
const write = (p, s) => fs.writeFileSync(p, s)
const readLF = (p) => read(p).replace(/\r\n/g, '\n')
const writeLF = (p, s) => {
  const crlf = read(p).includes('\r\n')
  write(p, crlf ? s.replace(/\n/g, '\r\n') : s)
}

const replaceOnce = (file, from, to, label) => {
  const src = readLF(file)
  const count = src.split(from).length - 1
  if (count !== 1) throw new Error(`${label}: anchor found ${count} times in ${file} (expected 1)`)
  writeLF(file, src.replace(from, to))
  console.log(`ok  ${label}`)
}

// 1. hasSeenHomeIntro is only ever read.
replaceOnce(
  'src/app/RootLayout.jsx',
  '  const [hasSeenHomeIntro, setHasSeenHomeIntro] = useState(() => {',
  '  const [hasSeenHomeIntro] = useState(() => {',
  'RootLayout: hasSeenHomeIntro is read-only',
)

// 2. A JSX comment cannot be a sibling before the root element of a return.
replaceOnce(
  'src/components/common/MelanoHomeIntro.jsx',
  `    return (
        {/* onExitStart fires on the first frame of the fade, so the hero's
            entrance plays THROUGH the fade instead of starting on a screen that is
            still fully covered. onExitComplete still marks the intro done for
            RootLayout's own bookkeeping. */}
        <AnimatePresence onExitStart={onExitStart} onExitComplete={onComplete}>`,
  `    return (
        <AnimatePresence
            /* Fires on the first frame of the fade, so the hero's entrance plays
               THROUGH the fade instead of starting on a screen that is still fully
               covered. onExitComplete still marks the intro done for RootLayout's
               own bookkeeping. */
            onExitStart={onExitStart}
            onExitComplete={onComplete}
        >`,
  'MelanoHomeIntro: move the JSX comment into the props',
)

// 3. The old constant is now unused.
replaceOnce(
  'src/components/common/PWAInstallBanner.jsx',
  `const ENTRANCE_SETTLE_MS = 2600
const SHOW_DELAY_MS = 1000 // 1 second delay before showing the banner
const SHOW_DELAY_AFTER_ENTRANCE_MS = ENTRANCE_SETTLE_MS`,
  `const ENTRANCE_SETTLE_MS = 2600`,
  'banner: single delay constant',
)

// 4. Pre-existing dead variable: cleared in three places, never assigned, so the
//    recheck it looks like it guards never existed. clearTimeout(undefined) is a
//    no-op, so removing it changes nothing.
{
  const file = 'src/components/common/PWAInstallBanner.jsx'
  let src = readLF(file)
  src = src.split('    let installStateRecheckTimer\n').join('')
  src = src.split('      if (installStateRecheckTimer) clearTimeout(installStateRecheckTimer)\n').join('')
  writeLF(file, src)
  console.log('ok  banner: removed the never-assigned recheck timer')
}

// 5. The new script runs in Node and uses its globals; the flat config only
//    declares browser globals (the pre-existing generate-sitemap.js has the same
//    four errors), so declare it in the file rather than widening the config.
replaceOnce(
  'scripts/generate-icons.js',
  `import fs from 'node:fs'`,
  `/* global process */
import fs from 'node:fs'`,
  'generate-icons: declare the node global it uses',
)
