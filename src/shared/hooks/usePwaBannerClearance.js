import { useEffect } from 'react'

/**
 * Keep the floating WhatsApp button clear of the PWA install banner.
 *
 * The banner is a fixed sibling whose height depends on its own text (the
 * message varies by state) and on the font, so the CSS offset cannot be a
 * constant — it was `9rem`, and once the banner grew to 120px the button
 * overlapped it by 8px. Measure the banner instead and publish the clearance as
 * a custom property the stylesheet uses. This runs only while the banner
 * exists, so there is no observer alive for the rest of the session.
 *
 * Re-runs whenever the button may (re)appear, i.e. when `phone` / `isAdminRoute`
 * change.
 */
export function usePwaBannerClearance(phone, isAdminRoute) {
  useEffect(() => {
    const wa = document.querySelector('.floating-whatsapp-button')
    const banner = document.querySelector('.pwa-install-banner')
    if (!wa || !banner || typeof ResizeObserver === 'undefined') return undefined

    const gap = 12 // breathing room between the banner top and the button
    const apply = () => {
      // Height only. The rect's position is unusable here: the banner sits in
      // the DOM translated off-screen until `.pwa-visible`, so rect.top is the
      // off-screen origin, not where the banner lands. Height is transform-
      // independent, and the stylesheet adds the banner's own bottom offset.
      wa.style.setProperty('--pwa-banner-clearance', `${Math.round(banner.getBoundingClientRect().height + gap)}px`)
    }

    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(banner)
    return () => {
      ro.disconnect()
      wa.style.removeProperty('--pwa-banner-clearance')
    }
  }, [phone, isAdminRoute])
}
