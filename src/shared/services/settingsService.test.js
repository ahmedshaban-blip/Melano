import { describe, expect, it, vi } from 'vitest'

const query = {
  maybeSingle: vi.fn(),
}

vi.mock('../../lib/supabaseClient.js', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => query),
      })),
    })),
  },
}))

import { CUSTOMER_SERVICE_WHATSAPP_KEY, getSettingsByKeys } from './settingsService.js'

describe('customer-service WhatsApp setting', () => {
  it('uses the same setting key saved by the admin dashboard', () => {
    expect(CUSTOMER_SERVICE_WHATSAPP_KEY).toBe('customer_service_phone')
  })

  it('exports the batched settings reader', () => {
    expect(getSettingsByKeys).toBeTypeOf('function')
  })
})
