import { AdminSpotlightProducts } from '../../components/AdminSpotlightProducts.jsx'
import CopyrightNotice from '../../../../../shared/ui/CopyrightNotice.jsx'

export function DashboardSpotlightSection({ dashboard }) {
  return (
    <>
      <AdminSpotlightProducts
        spotlightProducts={dashboard.spotlightProducts}
        dashboardError={dashboard.dashboardError}
        onOpenRestockModal={(prod) => {
          dashboard.setSelectedRestockProduct(prod)
          dashboard.setRestockAmount(10)
        }}
      />

      <footer className="admin-footer-copyright">
        <CopyrightNotice />
      </footer>
    </>
  )
}
