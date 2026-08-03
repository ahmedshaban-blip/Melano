import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import '@testing-library/jest-dom'
import { AvailabilityRequestsTab } from './AvailabilityRequestsTab.jsx'
import {
  normalizeStatusEnum,
  getStatusArabicLabel,
} from '../../../../services/productAvailabilityService.js'

describe('productAvailabilityService Status Mappings', () => {
  it('correctly maps internal status enum keys to Arabic status labels', () => {
    expect(getStatusArabicLabel('new')).toBe('جديد')
    expect(getStatusArabicLabel('contacted')).toBe('تم التواصل')
    expect(getStatusArabicLabel('available')).toBe('تم التوفير')
    expect(getStatusArabicLabel('closed')).toBe('مغلق')
  })

  it('normalizes Arabic status labels to internal enum keys', () => {
    expect(normalizeStatusEnum('جديد')).toBe('new')
    expect(normalizeStatusEnum('تم التواصل')).toBe('contacted')
    expect(normalizeStatusEnum('تم التوفير')).toBe('available')
    expect(normalizeStatusEnum('مغلق')).toBe('closed')
  })
})

describe('AvailabilityRequestsTab Component', () => {
  const sampleRequests = [
    {
      id: 'req-1',
      search_query: 'كريم الليل',
      contact_phone: '201012345678',
      status: 'new',
      created_at: '2026-08-01T10:00:00Z',
      products: null,
      internal_notes: '',
    },
    {
      id: 'req-2',
      search_query: 'سيروم عسل',
      contact_phone: '201098765432',
      status: 'contacted',
      created_at: '2026-08-02T12:00:00Z',
      products: null,
      internal_notes: 'تم الاتصال بالعميل',
    },
    {
      id: 'req-3',
      search_query: 'زيت اللافندر',
      contact_phone: '201112223334',
      status: 'available',
      created_at: '2026-08-03T09:00:00Z',
      products: { title: 'زيت اللافندر 50مل' },
      internal_notes: 'تم توفيره في المتجر',
    },
  ]

  it('renders requests table with Arabic status badges', () => {
    render(
      <AvailabilityRequestsTab
        requestStatus="all"
        setRequestStatus={vi.fn()}
        requestError=""
        requests={sampleRequests}
        copiedRequestId={null}
        handleCopyPhone={vi.fn()}
        tableProductSearches={{}}
        setTableProductSearches={vi.fn()}
        linkedProductIds={{}}
        setLinkedProductIds={vi.fn()}
        products={[]}
        openUpdateModal={vi.fn()}
      />
    )

    expect(screen.getByText('كريم الليل')).toBeInTheDocument()
    expect(screen.getAllByText('جديد').length).toBeGreaterThan(0)
    expect(screen.getAllByText('تم التواصل').length).toBeGreaterThan(0)
    expect(screen.getAllByText('تم التوفير').length).toBeGreaterThan(0)
  })

  it('triggers openUpdateModal when clicking status badge', () => {
    const mockOpenUpdateModal = vi.fn()

    const { container } = render(
      <AvailabilityRequestsTab
        requestStatus="all"
        setRequestStatus={vi.fn()}
        requestError=""
        requests={sampleRequests}
        copiedRequestId={null}
        handleCopyPhone={vi.fn()}
        tableProductSearches={{}}
        setTableProductSearches={vi.fn()}
        linkedProductIds={{}}
        setLinkedProductIds={vi.fn()}
        products={[]}
        openUpdateModal={mockOpenUpdateModal}
      />
    )

    const newBadge = container.querySelector('.status-badge--new')
    expect(newBadge).not.toBeNull()
    fireEvent.click(newBadge)

    expect(mockOpenUpdateModal).toHaveBeenCalledWith(sampleRequests[0], 'new')
  })

  it('triggers openUpdateModal when clicking edit action button', () => {
    const mockOpenUpdateModal = vi.fn()

    render(
      <AvailabilityRequestsTab
        requestStatus="all"
        setRequestStatus={vi.fn()}
        requestError=""
        requests={sampleRequests}
        copiedRequestId={null}
        handleCopyPhone={vi.fn()}
        tableProductSearches={{}}
        setTableProductSearches={vi.fn()}
        linkedProductIds={{}}
        setLinkedProductIds={vi.fn()}
        products={[]}
        openUpdateModal={mockOpenUpdateModal}
      />
    )

    const editButtons = screen.getAllByRole('button', { name: /تعديل/i })
    expect(editButtons.length).toBeGreaterThan(0)
    fireEvent.click(editButtons[0])

    expect(mockOpenUpdateModal).toHaveBeenCalledWith(sampleRequests[0], 'new')
  })

  it('renders accessible WhatsApp links with aria-hidden icon and unique aria-label per item', () => {
    render(
      <AvailabilityRequestsTab
        requestStatus="all"
        setRequestStatus={vi.fn()}
        requestError=""
        requests={sampleRequests}
        copiedRequestId={null}
        handleCopyPhone={vi.fn()}
        tableProductSearches={{}}
        setTableProductSearches={vi.fn()}
        linkedProductIds={{}}
        setLinkedProductIds={vi.fn()}
        products={[]}
        openUpdateModal={vi.fn()}
      />
    )

    const whatsappLink = screen.getByRole('link', { name: `تواصل عبر واتساب ${sampleRequests[0].contact_phone}` })
    expect(whatsappLink).toBeInTheDocument()
    expect(whatsappLink.getAttribute('href')).toBe(`https://wa.me/${sampleRequests[0].contact_phone}`)

    const iconSpan = whatsappLink.querySelector('.material-symbols-outlined')
    expect(iconSpan).toHaveAttribute('aria-hidden', 'true')
  })
})
