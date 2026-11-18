import { ORDER_STATUS } from '../../constants/orderStatus.js'

export const TRACKING_STEPS = [
  { key: ORDER_STATUS.NEW, label: 'تم الاستلام', icon: 'receipt_long' },
  { key: ORDER_STATUS.PROCESSING, label: 'قيد التجهيز', icon: 'inventory_2' },
  { key: ORDER_STATUS.SHIPPED, label: 'مع المندوب', icon: 'local_shipping' },
  { key: ORDER_STATUS.DELIVERED, label: 'تم التوصيل', icon: 'verified' },
]

export function getStepIndex(status) {
  switch (status) {
    case ORDER_STATUS.NEW:
      return 0
    case ORDER_STATUS.PROCESSING:
      return 1
    case ORDER_STATUS.SHIPPED:
      return 2
    case ORDER_STATUS.DELIVERED:
    case ORDER_STATUS.COMPLETED:
    case 'تم التوصيل':
      return 3
    default:
      return 0
  }
}
