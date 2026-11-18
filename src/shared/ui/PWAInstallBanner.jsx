import '../../styles/pwa-banner.css'
import { PWAInstallBar } from './pwa/PWAInstallBar.jsx'
import { PWAIosInstallGuide } from './pwa/PWAIosInstallGuide.jsx'
import { usePwaInstallBanner } from './pwa/usePwaInstallBanner.js'

export default function PWAInstallBanner() {
  const {
    isExcluded,
    isVisible,
    showInstallSuccess,
    showManualInstallHint,
    guideMode,
    onInstall,
    onDismiss,
    closeIosGuide,
  } = usePwaInstallBanner()

  if (isExcluded) {
    return null
  }

  return (
    <>
      <PWAInstallBar
        isVisible={isVisible}
        showInstallSuccess={showInstallSuccess}
        showManualInstallHint={showManualInstallHint}
        onInstall={onInstall}
        onDismiss={onDismiss}
      />

      <PWAIosInstallGuide guideMode={guideMode} onClose={closeIosGuide} />
    </>
  )
}
