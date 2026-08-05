import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'
import AdminDashboardPage from './AdminDashboardPage.jsx'
import { fetchCustomerById } from '../../services/customerService.js'

vi.mock('../../hooks/useSeo.js', () => ({
  useSeo: vi.fn(),
}))

vi.mock('../../context/adminRealtimeContext.js', () => ({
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

vi.mock('./dashboard/hooks/useAdminDashboardData.js', () => ({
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
      avgOrderValue: 357,
      trends: { totalSales: '+12%', totalOrders: '+5%', totalCustomers: '+8%', avgOrderValue: '+3%' },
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

vi.mock('./dashboard/hooks/useAdminActivityOrderModal.js', () => ({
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

vi.mock('../../services/customerService.js', () => ({
  fetchCustomerById: vi.fn(),
  customerRow: vi.fn(),
}))

vi.mock('../../services/productService.js', () => ({
  productRow: vi.fn(),
  dashboardProductFromRow: vi.fn(),
}))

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

    const customerActivityItem = screen.getByText('عميل جديد انضم للمتجر')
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

    const customerActivityItem = screen.getByText('عميل جديد انضم للمتجر')
    fireEvent.click(customerActivityItem)

    await waitFor(() => {
      expect(screen.getByText('تفاصيل بيانات العميل')).toBeInTheDocument()
      expect(screen.getByText('عميل جديد انضم للمتجر')).toBeInTheDocument()
      expect(screen.getByText('01099998888')).toBeInTheDocument()
    })
  })
})
