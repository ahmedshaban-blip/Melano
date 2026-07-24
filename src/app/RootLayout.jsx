import { Outlet } from 'react-router-dom'
import PWAInstallBanner from '../components/common/PWAInstallBanner.jsx'
import FloatingWhatsAppButton from '../components/common/FloatingWhatsAppButton.jsx'

export default function RootLayout() {
  return (
    <>
      <Outlet />
      <PWAInstallBanner />
      <FloatingWhatsAppButton />
    </>
  )
}
