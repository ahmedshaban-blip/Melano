export function createInitialConfirmModalState() {
  return {
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'تأكيد',
    confirmVariant: 'primary',
    icon: 'help_outline',
    isLoading: false,
    onConfirm: null,
  }
}

export function buildDeleteProductConfirm({ name }) {
  return {
    title: 'حذف المنتج',
    message: `هل أنت متأكد من حذف المنتج "${name}" نهائياً من المخزون؟`,
    confirmText: 'نعم، حذف المنتج',
    confirmVariant: 'danger',
    icon: 'delete',
  }
}

export function buildResetDiscountConfirm({ title, displayPrice }) {
  return {
    title: 'إلغاء الخصم للمنتج',
    message: `هل أنت متأكد من إلغاء الخصم عن المنتج "${title}" وإعادة سعره الأصلي${displayPrice ? ` (${displayPrice})` : ''}؟`,
    confirmText: 'نعم، استرجاع السعر الأصلي',
    confirmVariant: 'primary',
    icon: 'restart_alt',
  }
}

export function buildReapplyDiscountConfirm({ title, displayPrevPrice, currentPriceFormatted, priceRaw }) {
  return {
    title: 'إعادة تطبيق الخصم السابق',
    message: `هل أنت متأكد من إعادة تطبيق الخصم السابق على المنتج "${title}" ليصبح السعر ${displayPrevPrice} بدلاً من ${currentPriceFormatted || priceRaw}؟`,
    confirmText: 'نعم، إعادة الخصم',
    confirmVariant: 'primary',
    icon: 'redo',
  }
}

export function buildClearBulkDiscountsConfirm({ targetCount }) {
  return {
    title: 'إلغاء جميع الخصومات',
    message: `هل أنت متأكد من إلغاء الخصومات عن جميع المنتجات المعروضة (${targetCount} منتج) وإرجاعها لأسعارها الأصلية؟`,
    confirmText: 'نعم، إلغاء الخصومات الجماعية',
    confirmVariant: 'warning',
    icon: 'restart_alt',
  }
}
