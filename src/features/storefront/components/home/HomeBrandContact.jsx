import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { useRevealGate } from '../../../../shared/utils/revealGate.js'
import { getWhatsAppPhone } from './whatsAppPhone.js'

export { BrandsMarquee } from './BrandsMarquee.jsx'
export { HomeFooter } from './HomeFooter.jsx'

export function BeautyConsultation({ customerPhone }) {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 })
  const ready = useRevealGate()

  const shouldAnimate = ready && isInView

  return (
    <motion.section
      ref={sectionRef}
      className="home-newsletter"
      initial={{ opacity: 0, y: 55 }}
      animate={shouldAnimate ? { opacity: 1, y: 0 } : { opacity: 0, y: 55 }}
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
            whileHover={{ scale: 1.05, boxShadow: '0 12px 30px rgba(210, 121, 175, 0.4)' }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.6, delay: shouldAnimate ? 0.3 : 0 }}
            style={{
              padding: '1rem 2.5rem',
              border: '1px solid var(--color-primary, #d279af)',
              color: '#ffffff',
              background: 'var(--color-primary, #d279af)',
              fontSize: 'var(--font-size-label-md)',
              fontWeight: '700',
              letterSpacing: '0.12em',
              textDecoration: 'none',
              transition: 'background-color 180ms ease, border-color 180ms ease',
              display: 'inline-block'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'var(--color-primary-hover, #b04b86)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'var(--color-primary, #d279af)'}
          >
            اطلب الاستشارة الآن عبر واتساب
          </motion.a>
        </div>
      </div>
    </motion.section>
  )
}
