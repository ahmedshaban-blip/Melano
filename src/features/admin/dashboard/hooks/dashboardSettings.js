export const SETTINGS_KEYS = [
  'shipping_fee',
  'cod_fee',
  'customer_service_phone',
  'free_shipping_threshold',
  'free_shipping_active',
  'payment_wallet_number',
  'payment_instapay_address',
  'payment_instapay_phone',
  'min_stock_level',
]

const SETTINGS_INPUT_NORMALIZERS = {
  free_shipping_active: (value) => (value !== 'false' ? 'true' : 'false'),
}

export function toSettingsMap(settingsRows) {
  return new Map((settingsRows || []).map((row) => [row.key, row.value]))
}

// Only keys present in the response are returned, so untouched inputs keep their current value.
export function readSettingsInputOverrides(settingsMap) {
  const overrides = {}

  for (const key of SETTINGS_KEYS) {
    if (!settingsMap.has(key)) continue

    const normalize = SETTINGS_INPUT_NORMALIZERS[key]
    const value = settingsMap.get(key)
    overrides[key] = normalize ? normalize(value) : value
  }

  return overrides
}

// Pushes the resolved values into the matching state setters, skipping keys the response omitted.
export function applySettingsInputOverrides(overrides, setters) {
  for (const [key, value] of Object.entries(overrides)) {
    setters[key]?.(value)
  }
}
