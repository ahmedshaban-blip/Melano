import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useRevealGate } from '../../../../shared/utils/revealGate.js'
import CopyrightNotice from '../../../../shared/ui/CopyrightNotice.jsx'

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
    <motion.section
      ref={marqueeRef}
      className={`home-brands${isMarqueeInView ? ' home-brands--in-view' : ''}`}
      aria-label="العلامات التجارية"
      initial={{ opacity: 0, x: 80, scale: 0.96 }}
      animate={hasEntered ? { opacity: 1, x: 0, scale: 1 } : undefined}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
    >
      <div>
        {marqueeBrandNames.map((brandName, index) => (
          <span key={`${brandName}-${index}`}>{brandName}</span>
        ))}
      </div>
    </motion.section>
  )
}

function getWhatsAppPhone(rawPhone) {
  const cleaned = (rawPhone || '').replace(/\s+/g, '')
  if (cleaned.startsWith('0')) {
    return '2' + cleaned
  }
  return cleaned
}

export function BeautyConsultation({ customerPhone }) {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 })
  const ready = useRevealGate()

  const shouldAnimate = ready && isInView

  return (
    <motion.section
      ref={sectionRef}
      className="home-newsletter"
      initial={{ opacity: 0, y: 55, scale: 0.97 }}
      animate={shouldAnimate ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 55, scale: 0.97 }}
      transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
    >
      <div style={{ position: 'relative', zIndex: 2 }}>
        <motion.h2
          initial={{ opacity: 0, x: 60 }}
          animate={shouldAnimate ? { opacity: 1, x: 0 } : { opacity: 0, x: 60 }}
          transition={{ duration: 0.65, delay: shouldAnimate ? 0.1 : 0, ease: [0.16, 1, 0.3, 1] }}
        >
          استشارة جمالية مخصصة
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, x: -60 }}
          animate={shouldAnimate ? { opacity: 1, x: 0 } : { opacity: 0, x: -60 }}
          transition={{ duration: 0.65, delay: shouldAnimate ? 0.2 : 0, ease: [0.16, 1, 0.3, 1] }}
        >
          هل تحتاجين لمساعدة في اختيار المنتجات المناسبة لنوع بشرتك؟ تواصلي معنا فوراً للحصول على استشارة فورية ومجانية.
        </motion.p>
        <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center' }}>
          <motion.a
            href={`https://wa.me/${getWhatsAppPhone(customerPhone)}`}
            target="_blank"
            rel="noopener noreferrer"
            initial={{ opacity: 0, scale: 0.88 }}
            animate={shouldAnimate ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.88 }}
            whileHover={{ scale: 1.05, boxShadow: '0 12px 30px rgba(115, 92, 0, 0.4)' }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.6, delay: shouldAnimate ? 0.3 : 0 }}
            style={{
              padding: '1rem 2.5rem',
              border: '1px solid var(--color-primary, #735c00)',
              color: '#ffffff',
              background: 'var(--color-primary, #735c00)',
              fontSize: 'var(--font-size-label-md)',
              fontWeight: '700',
              letterSpacing: '0.12em',
              textDecoration: 'none',
              transition: 'background-color 180ms ease, border-color 180ms ease',
              display: 'inline-block'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = '#c55f98'}
            onMouseOut={(e) => e.currentTarget.style.background = 'var(--color-primary, #d279af)'}
          >
            اطلب الاستشارة الآن عبر واتساب
          </motion.a>
        </div>
      </div>
    </motion.section>
  )
}

export function HomeFooter({ customerPhone }) {
  return (
    <footer className="home-footer">
      <div className="home-footer__grid">
        <section>
          <h2>MELANO</h2>
          <p>نرتقي بالجمال والفخامة الحديثة.</p>
          <div className="home-socials">
            <a href="https://www.instagram.com/milanoaccessories1?igsh=cHYycWxjZWZ30Xpy" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-instagram"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
            </a>
            <a href="https://www.facebook.com/share/1CrKpjG7uF/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-facebook"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
            </a>
          </div>
        </section>
        <section>
          <h3>تسوق</h3>
          <Link to="/collection">العناية بالبشرة</Link>
          <Link to="/collection">المكياج</Link>
          <Link to="/collection">العطور</Link>
          <Link to="/collection">العناية بالجسم</Link>
        </section>
        <section>
          <h3>المساعدة</h3>
          <a href={`https://wa.me/${getWhatsAppPhone(customerPhone)}`} target="_blank" rel="noopener noreferrer">خدمة العملاء</a>
          <Link to="/terms">شروط الخدمة</Link>
          <Link to="/privacy-policy">سياسة الخصوصية</Link>
        </section>
        <section>
          <h3>اتصل بنا</h3>
          <p>المنيا - مركز مغاغة</p>
          <p>شارع معمل الشمس المتفرع من شارع الجمهورية او السلام بجوار المدرسة الانجيلية</p>
          {/* <p>contact@melanocosmetics.com</p> */}
          <p dir="ltr" style={{ textAlign: 'right' }}>{customerPhone}</p>
        </section>
      </div>
      <CopyrightNotice className="home-footer__copyright" />
    </footer>
  )
}
