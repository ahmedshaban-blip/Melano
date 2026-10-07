export const ORDER_STATUS = {
  NEW: 'new',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
}

// Legacy Arabic status values still present in older order rows.
export const ORDER_STATUS_LEGACY_AR = {
  DELIVERED: 'تم التوصيل',
  CANCELLED: 'ملغي',
}

export const ORDER_STATUS_LABELS = {
  [ORDER_STATUS.NEW]: 'جديد',
  [ORDER_STATUS.PROCESSING]: 'قيد التنفيذ',
  [ORDER_STATUS.SHIPPED]: 'تم الشحن',
  [ORDER_STATUS.DELIVERED]: 'تم التوصيل',
  [ORDER_STATUS.CANCELLED]: 'ملغي',
}

export const COMPLETED_STATUSES = [
  ORDER_STATUS.DELIVERED,
  ORDER_STATUS.COMPLETED,
  ORDER_STATUS_LEGACY_AR.DELIVERED,
]

export const CANCELLED_STATUSES = [
  ORDER_STATUS.CANCELLED,
  ORDER_STATUS_LEGACY_AR.CANCELLED,
]

export function isCompletedStatus(status) {
  return COMPLETED_STATUSES.includes(status)
}

export function isCancelledStatus(status) {
  return CANCELLED_STATUSES.includes(status)
}
