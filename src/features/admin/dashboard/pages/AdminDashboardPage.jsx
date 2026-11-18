import { useState } from 'react'
import { useSeo } from '../../../../shared/hooks/useSeo.js'
import { useAdminRealtime } from '../../notifications/index.js'

import { useAdminDashboardData } from '../hooks/useAdminDashboardData.js'
import { useAdminActivityOrderModal } from '../hooks/useAdminActivityOrderModal.js'
import { useDashboardPeriod } from '../hooks/useDashboardPeriod.js'
import { useUnifiedActivityClick } from '../hooks/useUnifiedActivityClick.js'

import { DashboardTopSection } from './dashboard/DashboardTopSection.jsx'
import { DashboardSettingsAndMetrics } from './dashboard/DashboardSettingsAndMetrics.jsx'
import { DashboardDetailsGrid } from './dashboard/DashboardDetailsGrid.jsx'
import { DashboardSpotlightSection } from './dashboard/DashboardSpotlightSection.jsx'
import { DashboardModals } from './dashboard/DashboardModals.jsx'

export default function AdminDashboardPage() {
  useSeo({
    title: 'لوحة التحكم للمشرف',
    noindex: true,
  })

  const realtime = useAdminRealtime()
  const [isActivityDrawerOpen, setIsActivityDrawerOpen] = useState(false)
  const [activityFilter, setActivityFilter] = useState('all')

  const dashboard = useAdminDashboardData()
  const activityOrder = useAdminActivityOrderModal(realtime.markAsRead, dashboard.setRefreshKey)
  const period = useDashboardPeriod({
    timePeriod: dashboard.timePeriod, setTimePeriod: dashboard.setTimePeriod,
    customStart: dashboard.customStart, setCustomStart: dashboard.setCustomStart,
    customEnd: dashboard.customEnd, setCustomEnd: dashboard.setCustomEnd,
    appliedCustomStart: dashboard.appliedCustomStart, setAppliedCustomStart: dashboard.setAppliedCustomStart,
    appliedCustomEnd: dashboard.appliedCustomEnd, setAppliedCustomEnd: dashboard.setAppliedCustomEnd,
  })
  const unifiedClick = useUnifiedActivityClick({
    spotlightProducts: dashboard.spotlightProducts,
    markAsRead: realtime.markAsRead,
    handleActivityClick: activityOrder.handleActivityClick,
    setSelectedRestockProduct: dashboard.setSelectedRestockProduct,
  })

  const openActivityDrawer = () => setIsActivityDrawerOpen(true)

  return (
    <>
      <DashboardTopSection
        dashboard={dashboard}
        period={period}
        realtime={realtime}
        onOpenActivityDrawer={openActivityDrawer}
        onSelectLowStockProduct={unifiedClick.handleUnifiedActivityClick}
      />
      <DashboardSettingsAndMetrics dashboard={dashboard} />
      <DashboardDetailsGrid
        dashboard={dashboard}
        realtime={realtime}
        onOpenActivityDrawer={openActivityDrawer}
        onPeriodChange={period.handlePeriodChange}
      />
      <DashboardSpotlightSection dashboard={dashboard} />

      <DashboardModals
        dashboard={dashboard}
        realtime={realtime}
        activityOrder={activityOrder}
        unifiedClick={unifiedClick}
        isActivityDrawerOpen={isActivityDrawerOpen}
        onCloseActivityDrawer={() => setIsActivityDrawerOpen(false)}
        activityFilter={activityFilter}
        setActivityFilter={setActivityFilter}
      />
    </>
  )
}
