import { describe, expect, it, vi, afterEach } from 'vitest'
import { paginateActivities } from './activitiesPagination.js'
import { createFilterParams, hasFilterParamsChanged } from './dashboardFilters.js'
import { applySettingsInputOverrides, readSettingsInputOverrides, toSettingsMap } from './dashboardSettings.js'
import { createSettingSaver } from './settingSaver.js'

describe('toSettingsMap', () => {
  it('maps rows by key and tolerates missing data', () => {
    expect(toSettingsMap([{ key: 'cod_fee', value: '20' }]).get('cod_fee')).toBe('20')
    expect(toSettingsMap(null).size).toBe(0)
    expect(toSettingsMap(undefined).size).toBe(0)
  })
})

describe('readSettingsInputOverrides', () => {
  it('returns only the keys present in the response', () => {
    const overrides = readSettingsInputOverrides(toSettingsMap([
      { key: 'shipping_fee', value: '80' },
      { key: 'payment_instapay_address', value: 'test@instapay' },
    ]))

    expect(overrides).toEqual({ shipping_fee: '80', payment_instapay_address: 'test@instapay' })
  })

  it('normalizes free_shipping_active to a string flag', () => {
    const read = (value) => readSettingsInputOverrides(toSettingsMap([{ key: 'free_shipping_active', value }]))

    expect(read('false').free_shipping_active).toBe('false')
    expect(read('true').free_shipping_active).toBe('true')
    expect(read(false).free_shipping_active).toBe('true')
  })
})

describe('applySettingsInputOverrides', () => {
  it('routes values to the matching setter and ignores unknown keys', () => {
    const setShippingFeeInput = vi.fn()
    const setCodFeeInput = vi.fn()

    applySettingsInputOverrides({ shipping_fee: '80', missing_key: 'x' }, {
      shipping_fee: setShippingFeeInput,
      cod_fee: setCodFeeInput,
    })

    expect(setShippingFeeInput).toHaveBeenCalledWith('80')
    expect(setCodFeeInput).not.toHaveBeenCalled()
  })
})

describe('paginateActivities', () => {
  const activities = Array.from({ length: 45 }, (_, i) => ({ id: i }))

  it('returns the requested page with hasMore and total count', () => {
    expect(paginateActivities(activities, 0, 20)).toEqual({
      activities: activities.slice(0, 20),
      activitiesHasMore: true,
      activitiesTotalCount: 45,
    })

    expect(paginateActivities(activities, 2, 20).activitiesHasMore).toBe(false)
  })

  it('handles an empty list', () => {
    expect(paginateActivities([], 0, 20)).toEqual({
      activities: [],
      activitiesHasMore: false,
      activitiesTotalCount: 0,
    })
  })
})

describe('hasFilterParamsChanged', () => {
  const base = createFilterParams({
    timePeriod: 'all',
    appliedCustomStart: null,
    appliedCustomEnd: null,
    refreshKey: 0,
  })

  it('detects each change signal independently', () => {
    expect(hasFilterParamsChanged(base, base)).toBe(false)
    expect(hasFilterParamsChanged(base, { ...base, timePeriod: 'month' })).toBe(true)
    expect(hasFilterParamsChanged(base, { ...base, appliedCustomStart: '2026-01-01' })).toBe(true)
    expect(hasFilterParamsChanged(base, { ...base, appliedCustomEnd: '2026-02-01' })).toBe(true)
    expect(hasFilterParamsChanged(base, { ...base, refreshKey: 1 })).toBe(true)
  })
})

describe('createSettingSaver', () => {
  const setSaving = vi.fn()
  const setError = vi.fn()

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('runs every step in order, alerts on success and clears the error', async () => {
    vi.stubGlobal('alert', vi.fn())
    const first = vi.fn().mockResolvedValue({ error: null })
    const second = vi.fn().mockResolvedValue({ error: null })

    await createSettingSaver({
      steps: [first, second],
      successMessage: 'تم الحفظ.',
      errorPrefix: 'فشل: ',
      setSaving,
      setError,
    })()

    expect(first).toHaveBeenCalledBefore(second)
    expect(setSaving.mock.calls).toEqual([[true], [false]])
    expect(setError.mock.calls).toEqual([['']])
    expect(alert).toHaveBeenCalledWith('تم الحفظ.')
  })

  it('reports the prefixed error and stops at the failing step', async () => {
    vi.stubGlobal('alert', vi.fn())
    vi.spyOn(console, 'error').mockImplementation(() => { })
    const failing = vi.fn().mockResolvedValue({ error: new Error('boom') })
    const later = vi.fn().mockResolvedValue({ error: null })

    await createSettingSaver({
      steps: [failing, later],
      successMessage: 'تم الحفظ.',
      errorPrefix: 'فشل: ',
      setSaving,
      setError,
    })()

    expect(later).not.toHaveBeenCalled()
    expect(alert).not.toHaveBeenCalled()
    expect(setError).toHaveBeenLastCalledWith('فشل: boom')
    expect(setSaving).toHaveBeenLastCalledWith(false)
  })
})