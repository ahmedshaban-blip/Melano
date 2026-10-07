/* One-off: rewrite the font-loading block in index.html.
 * Uses ASCII-only anchors so the surrounding UTF-8 (em dashes, Arabic) is never
 * round-tripped through a shell. Deleted after use.
 */
import fs from 'node:fs'

const FILE = 'index.html'
let html = fs.readFileSync(FILE, 'utf8')

const startAnchor = '  <!-- The LCP element'
// The file may use CRLF; anchor on a newline-insensitive slice.
const scriptTagIndex = html.indexOf("  <script>")
if (scriptTagIndex === -1) throw new Error('script anchor not found')

const start = html.indexOf(startAnchor)
if (start === -1) throw new Error('start anchor not found')
const end = scriptTagIndex
if (end < start) throw new Error('anchors out of order')

const replacement = `  <!-- The LCP element is the hero <h1>, which renders in IBM Plex Sans Arabic
       700 (measured: the h1 computes to "IBM Plex Sans Arabic", 36px/700). A
       browser only requests a webfont once an element that needs it is in the
       layout, and the homepage used to mount only after the splash had finished,
       so the face was requested at ~2.5s, long after the bundle had parsed, and
       the heading painted TWICE (fallback face, then the real one). Preloading
       the Arabic subsets for the two weights the hero and the first screen use
       starts the download in the first pass, in parallel with the bundle.
       These two URLs are the files the blocking request below actually resolves
       to, measured with a CDP sweep of the loaded @font-face rules:
       43.2kB at 700 (the h1) and 32.8kB at 600 (section headings).
       If Google rotates the v15 path these preloads 404, which is inert: the
       browser logs the failure and the @font-face still loads the font. -->
  <link rel="preload" as="font" type="font/woff2" crossorigin href="https://fonts.gstatic.com/s/ibmplexsansarabic/v15/Qw3NZRtWPQCuHme67tEYUIx3Kh0PHR9N6YOG-eCRXMR5Kw.woff2">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="https://fonts.gstatic.com/s/ibmplexsansarabic/v15/Qw3NZRtWPQCuHme67tEYUIx3Kh0PHR9N6YOG-eCUXMRrKATt.woff2">

  <!-- ONLY what the first screen needs, in ONE render-blocking request.

       Measured before this change (cold production load, 390x844): 17 font files,
       1590 kB, the first at 3062ms and the last at 5025ms. Break-down, and what
       was done about each part:

         - Material Symbols Outlined: 1111 kB, i.e. 70% of every font byte on the
           page, because it was the entire variable font, and it landed at ~4.2s.
           It is now a subset of exactly the 105 icons this app renders
           (scripts/generate-icons.js -> src/styles/material-symbols-subset.css,
           ~30 kB) imported from main.jsx instead of requested here. This is the
           single largest font win on the page.
         - Noto Sans Arabic was downloaded in FOUR weights (400/500/600/700)
           because --font-storefront-body is "Tajawal, 'Noto Sans Arabic'" and
           Tajawal was requested without its 600, so every 600-weight element fell
           through to Noto. Tajawal now carries 400/500/700; Noto keeps its place
           in the stack as a fallback but is no longer on any first-screen path.
         - Playfair Display (--font-heading) and Inter (--font-body) are NOT
           first-screen storefront fonts. base.css puts --font-heading on
           h1/h2/h3, but every storefront heading overrides it with
           --font-storefront-heading, and the storefront body overrides
           --font-body. They are still needed for Latin text and by
           src/styles/admin.css and src/pages/admin/**, so they are kept, but
           moved OFF the critical path to the async link below.
         - Cairo is NOT requested at all (measured: it appears only as a mid-stack
           fallback and all of its @font-face rules stayed unloaded). The name
           stays in the font-family stacks as a last-resort fallback. -->
  <link
    href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@500;600;700&amp;family=Tajawal:wght@400;500;700&amp;display=swap"
    rel="stylesheet" />

  <!-- Everything else, off the critical path.
       media="print" + onload is the standard non-blocking pattern: the browser
       fetches it without delaying first paint, then promotes it to an all-media
       sheet once it loads. The noscript copy covers the no-JS case; loading it
       twice is harmless because the response is cached. -->
  <link
    href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&amp;family=Inter:wght@400;500;600;700&amp;family=Noto+Sans+Arabic:wght@400;500;600;700&amp;display=swap"
    rel="stylesheet"
    media="print"
    onload="this.media='all'" />
  <noscript>
    <link
      href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&amp;family=Inter:wght@400;500;600;700&amp;family=Noto+Sans+Arabic:wght@400;500;600;700&amp;display=swap"
      rel="stylesheet" />
  </noscript>
`

html = html.slice(0, start) + replacement + html.slice(end)
fs.writeFileSync(FILE, html)
console.log('index.html rewritten: font block replaced, bytes now', html.length)
