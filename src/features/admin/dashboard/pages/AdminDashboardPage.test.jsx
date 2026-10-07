import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import AdminDashboardPage from './AdminDashboardPage.jsx'
import { fetchCustomerById } from '../../../account/index.js'

vi.mock('../../../../shared/hooks/useSeo.js', () => ({
  useSeo: vi.fn(),
}))

vi.mock('../../notifications/store/AdminRealtimeContext.jsx', () => ({
  useAdminRealtime: vi.fn(() => ({
    realtimeNotifications: [
      {
        id: 'customer-101',
        type: 'customers',
        entityId: 'cust-101',
        title: 'عميل جديد انضم للمتجر',
        desc: '01099998888',
        time: 'منذ 5 دقائق',
        isRead: false,
      },
    ],
    isRealtimeConnected: true,
    audioNotice: null,
    unreadCount: 1,
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(),
    isAudioBlocked: false,
    unlockAudio: vi.fn(),
  })),
}))

vi.mock('../hooks/useAdminDashboardData.js', () => ({
  useAdminDashboardData: vi.fn(() => ({
    timePeriod: '7-days',
    setTimePeriod: vi.fn(),
    customStart: null,
    setCustomStart: vi.fn(),
    customEnd: null,
    setCustomEnd: vi.fn(),
    appliedCustomStart: null,
    setAppliedCustomStart: vi.fn(),
    appliedCustomEnd: null,
    setAppliedCustomEnd: vi.fn(),
    metrics: {
      totalSales: 15000,
      totalOrders: 42,
      totalCustomers: 120,
      pendingOrders: 5,
      activeProducts: 15,
      draftProducts: 2,
      lowStockProducts: 3,
      inventoryValue: 42000,
      bestSellerName: 'سيروم الحرير',
      bestSellerFooter: 'الأكثر مبيعاً هذا الشهر',
      avgOrderValue: 357,
      // Must match trendSummary() shape: { value, direction, ... }
      // AdminMetricsGrid reads trends.sales / .orders / .customers
      trends: {
        sales: { value: 12, direction: 'up', currentValue: 15000, previousValue: 13400 },
        orders: { value: 5, direction: 'up', currentValue: 42, previousValue: 40 },
        customers: { value: 8, direction: 'up', currentValue: 120, previousValue: 111 },
        avgOrderValue: { value: 3, direction: 'up', currentValue: 357, previousValue: 346 },
      },
    },
    chartData: [],
    spotlightProducts: [],
    isLoading: false,
    dashboardError: null,
    shippingFeeInput: '50',
    setShippingFeeInput: vi.fn(),
    isSavingFee: false,
    codFeeInput: '15',
    setCodFeeInput: vi.fn(),
    isSavingCodFee: false,
    phoneInput: '01000000000',
    setPhoneInput: vi.fn(),
    isSavingPhone: false,
    freeShippingThresholdInput: '500',
    setFreeShippingThresholdInput: vi.fn(),
    freeShippingActiveInput: true,
    setFreeShippingActiveInput: vi.fn(),
    isSavingThreshold: false,
    walletNumberInput: '',
    setWalletNumberInput: vi.fn(),
    isSavingWallet: false,
    instapayAddressInput: '',
    setInstapayAddressInput: vi.fn(),
    instapayPhoneInput: '',
    setInstapayPhoneInput: vi.fn(),
    isSavingInstapay: false,
    isExporting: false,
    selectedRestockProduct: null,
    setSelectedRestockProduct: vi.fn(),
    restockAmount: 10,
    setRestockAmount: vi.fn(),
    isUpdatingStock: false,
    stockError: null,
    newAvailabilityRequests: [],
    setRefreshKey: vi.fn(),
    handleExport: vi.fn(),
    handleSaveShippingFee: vi.fn(),
    handleSaveCodFee: vi.fn(),
    handleSavePhone: vi.fn(),
    handleSaveFreeShippingSettings: vi.fn(),
    handleSaveWalletNumber: vi.fn(),
    handleSaveInstapay: vi.fn(),
    handleSaveStock: vi.fn(),
  })),
}))

vi.mock('../hooks/useAdminActivityOrderModal.js', () => ({
  useAdminActivityOrderModal: vi.fn(() => ({
    selectedActivityOrder: null,
    setSelectedActivityOrder: vi.fn(),
    isOrderModalLoading: false,
    orderModalError: null,
    isUpdatingModalOrderStatus: false,
    handleActivityClick: vi.fn(),
    handleModalStatusChanged: vi.fn(),
  })),
}))

vi.mock('../../../account/services/customerService.js', () => ({
  fetchCustomerById: vi.fn(),
  customerRow: vi.fn(),
}))

// Keep the real module (formatCurrency etc. are used by dashboard components)
// and only stub the two data-access functions this test needs to control.
vi.mock('../../../catalog/services/productService.js', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    productRow: vi.fn(),
    dashboardProductFromRow: vi.fn(),
  }
})

describe('AdminDashboardPage - Customer Activity Entry', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('opens customer details modal with fetched data when clicking a customer activity entry', async () => {
    fetchCustomerById.mockResolvedValueOnce({
      id: 'cust-101',
      full_name: 'فاطمة الزهراء',
      phone: '01012345678',
      email: 'fatima@example.com',
      address: 'الجيزة، مصر',
    })

    render(
      <MemoryRouter>
        <AdminDashboardPage />
      </MemoryRouter>
    )

    const notifBtn = screen.getByRole('button', { name: /فتح سجل الأنشطة والإشعارات/i })
    fireEvent.click(notifBtn)

    // AdminDashboardPage renders a static preview list that reuses the
    // .timeline-item class but has no click handler; the real clickable entry
    // lives inside the activity drawer. Scope the query to the drawer.
    const drawer = document.querySelector('.drawer-header').closest('div').parentElement
    const customerActivityItem = within(drawer).getByText('عميل جديد انضم للمتجر')
    fireEvent.click(customerActivityItem)

    await waitFor(() => {
      expect(fetchCustomerById).toHaveBeenCalledWith('cust-101')
      expect(screen.getByText('تفاصيل بيانات العميل')).toBeInTheDocument()
      expect(screen.getByText('فاطمة الزهراء')).toBeInTheDocument()
      expect(screen.getByText('01012345678')).toBeInTheDocument()
      expect(screen.getByText('fatima@example.com')).toBeInTheDocument()
    })
  })

  it('falls back to activity payload when fetchCustomerById returns null or fails', async () => {
    fetchCustomerById.mockRejectedValueOnce(new Error('Network error'))

    render(
      <MemoryRouter>
        <AdminDashboardPage />
      </MemoryRouter>
    )

    const notifBtn = screen.getByRole('button', { name: /فتح سجل الأنشطة والإشعارات/i })
    fireEvent.click(notifBtn)

    // Only the drawer's entry is clickable (see comment in the test above).
    const drawer = document.querySelector('.drawer-header').closest('div').parentElement
    const customerActivityItem = within(drawer).getByText('عميل جديد انضم للمتجر')
    fireEvent.click(customerActivityItem)

    await waitFor(() => {
      // The fallback path: when fetchCustomerById rejects, the modal must still
      // open using the activity payload (title + desc) rather than real data.
      expect(screen.getByText('تفاصيل بيانات العميل')).toBeInTheDocument()
      expect(screen.getAllByText('عميل جديد انضم للمتجر').length).toBeGreaterThan(0)
      expect(screen.getAllByText('01099998888').length).toBeGreaterThan(0)
      // The real customer row was never returned, so its name must not appear.
      expect(screen.queryByText('فاطمة الزهراء')).not.toBeInTheDocument()
    })
  })
})
