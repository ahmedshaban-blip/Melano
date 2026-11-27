import { createSettingSaver } from './settingSaver.js'
import { upsertDashboardSetting } from '../services/dashboardService.js'

const MIN_STOCK_ERROR = 'يرجى إدخال رقم صحيح أكبر من أو يساوي 1 للحد الأدنى للمخزون.'

function normalizeMinStockInput(rawInput) {
  return String(rawInput ?? '').trim()
}

export function validateMinStockInput(rawInput) {
  const trimmed = normalizeMinStockInput(rawInput)
  if (!/^\d+$/.test(trimmed) || Number(trimmed) < 1) {
    return MIN_STOCK_ERROR
  }
  return ''
}

export function buildMinStockSettingSaver({ minStockLevelInput, setIsSavingMinStock, setDashboardError, onRefresh }) {
  return {
    handleSaveMinStockLevel: createSettingSaver({
      validate: () => validateMinStockInput(minStockLevelInput),
      steps: [
        () => upsertDashboardSetting('min_stock_level', String(Number(normalizeMinStockInput(minStockLevelInput)))),
      ],
      successMessage: 'تم حفظ الحد الأدنى للمخزون بنجاح.',
      errorPrefix: 'تعذر حفظ الحد الأدنى للمخزون: ',
      setSaving: setIsSavingMinStock,
      setError: setDashboardError,
      onSuccess: onRefresh,
    }),
  }
}
