import { AdminSettingsPanel } from '../../components/AdminSettingsPanel.jsx'
import { AdminMetricsGrid } from '../../components/AdminMetricsGrid.jsx'

export function DashboardSettingsAndMetrics({ dashboard }) {
  return (
    <>
      <AdminSettingsPanel {...dashboard} />

      <AdminMetricsGrid
        metrics={dashboard.metrics}
        isLoading={dashboard.isLoading}
        newAvailabilityRequests={dashboard.newAvailabilityRequests}
      />
    </>
  )
}
