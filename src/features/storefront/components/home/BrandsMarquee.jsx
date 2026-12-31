import { useRef } from 'react'
import { useInView } from 'framer-motion'

const brandNames = [
  'شيجلام',
  'فيكتوريا سيكريت',
  'باث اند بودي',
  'لوريال',
  'شيجلام',
  'فيكتوريا سيكريت',
  'باث اند بودي',
  'لوريال',
  'شيجلام',
  'فيكتوريا سيكريت',
  'باث اند بودي',
  'لوريال',
]

/* Four identical copies, because the keyframe shifts the track by exactly one
   copy (25% of its width) and the copies still ahead have to cover the whole
   viewport for the entire cycle. With two copies the track was one copy
   (≈2400 px) wide after the shift, so on a 2560 or 3840 px display the strip
   ran out of content and went blank before the loop restarted. Three copies
   (≈7200 px) stay covered on anything up to 7K. */
const marqueeBrandNames = Array.from({ length: 4 }).flatMap(() => brandNames)

export function BrandsMarquee() {
  const marqueeRef = useRef(null)
  // Two observers, deliberately. `isMarqueeInView` must keep tracking live
  // visibility because it gates the requestAnimationFrame loop below — that loop
  // has to start and stop with the viewport. `hasEntered` is the entrance
  // animation, which should play once and stay settled rather than replaying
  // every time the section re-enters the viewport. The `once: true` observer
  // disconnects itself after firing, so the steady-state cost is one observer.
  const isMarqueeInView = useInView(marqueeRef, { amount: 0.1 })
  const hasEntered = useInView(marqueeRef, { once: true, amount: 0.1 })

  /* The marquee is a CSS keyframe animation now, driven by a class this
     component toggles from visibility. The old loop wrote
     `track.style.transform` on every frame (33 inline writes per scroll pass in
     the trace) and relied on a permanent `will-change: transform` layer - the
     only one left on the page, against this stylesheet's own rule at the hero
     picture. A translate keyframe is composited without either. */

  return (
    <section
      ref={marqueeRef}
      className={`home-brands${isMarqueeInView ? ' home-brands--in-view' : ''}${hasEntered ? ' home-brands--entered' : ''}`}
      aria-label="العلامات التجارية"
    >
      <div>
        {marqueeBrandNames.map((brandName, index) => (
          <span key={`${brandName}-${index}`}>{brandName}</span>
        ))}
      </div>
    </section>
  )
}
