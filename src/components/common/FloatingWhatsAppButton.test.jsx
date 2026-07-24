import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router-dom'
import FloatingWhatsAppButton from './FloatingWhatsAppButton.jsx'
import { normalizeWhatsAppPhone } from '../../utils/whatsapp.js'
import { getCustomerServiceWhatsApp } from '../../services/settingsService.js'

vi.mock('../../services/settingsService.js', () => ({
  getCustomerServiceWhatsApp: vi.fn(),
}))

function renderButton(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <FloatingWhatsAppButton />
    </MemoryRouter>
  )
}

describe('FloatingWhatsAppButton', () => {
  afterEach(() => {
    vi.clearAllMocks()
  })

  it('normalizes international phone values and rejects invalid values', () => {
    expect(normalizeWhatsAppPhone('+20 100 123 4567')).toBe('201001234567')
    expect(normalizeWhatsAppPhone('0100 123 4567')).toBe('201001234567')
    expect(normalizeWhatsAppPhone('00201001234567')).toBe('201001234567')
    expect(normalizeWhatsAppPhone('not-a-phone')).toBeNull()
    expect(normalizeWhatsAppPhone('1234567')).toBeNull()
  })

  it('opens the configured customer-service WhatsApp chat in a new tab', async () => {
    getCustomerServiceWhatsApp.mockResolvedValue('+20 100 123 4567')

    renderButton()

    const link = await screen.findByRole('link', { name: 'تواصل عبر واتساب' })
    expect(link).toHaveAttribute('href', 'https://wa.me/201001234567')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link.querySelector('img')).toHaveAttribute('src', '/whatsapp.png')
  })

  it('hides the button when the configured phone is invalid', async () => {
    getCustomerServiceWhatsApp.mockResolvedValue('invalid')

    const { container } = renderButton()

    await waitFor(() => {
      expect(getCustomerServiceWhatsApp).toHaveBeenCalledOnce()
    })
    expect(container.querySelector('.floating-whatsapp-button')).not.toBeInTheDocument()
  })

  it('hides the button when the settings request fails', async () => {
    getCustomerServiceWhatsApp.mockRejectedValue(new Error('Settings unavailable'))

    const { container } = renderButton()

    await waitFor(() => {
      expect(getCustomerServiceWhatsApp).toHaveBeenCalledOnce()
    })
    expect(container.querySelector('.floating-whatsapp-button')).not.toBeInTheDocument()
  })

  it('does not request or render the button on admin routes', () => {
    getCustomerServiceWhatsApp.mockResolvedValue('201001234567')

    const { container } = renderButton('/admin/orders')

    expect(getCustomerServiceWhatsApp).not.toHaveBeenCalled()
    expect(container.querySelector('.floating-whatsapp-button')).not.toBeInTheDocument()
  })
})
