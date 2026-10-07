export function getWhatsAppPhone(rawPhone) {
  const cleaned = (rawPhone || '').replace(/\s+/g, '')
  if (cleaned.startsWith('0')) {
    return '2' + cleaned
  }
  return cleaned
}

export function formatPhoneDisplay(phone) {
  const cleaned = (phone || '').replace(/\s+/g, '')
  if (cleaned.length === 11 && cleaned.startsWith('0')) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 7)} ${cleaned.slice(7)}`
  }
  return phone
}

export function splitWalletNumbers(walletNumber) {
  return (walletNumber || '').split(/[,،/;\n]+/).map((w) => w.trim()).filter(Boolean)
}

export function getTransferInstructions(wallets, instapayAddress, instapayPhone) {
  const hasWallets = wallets.length > 0
  const hasInstaPay = !!(instapayAddress || instapayPhone)

  if (hasWallets && hasInstaPay) {
    return 'أرسل عبر المحفظة كاش أو إنستا باي'
  }
  if (hasWallets) {
    return 'أرسل عبر المحفظة كاش'
  }
  if (hasInstaPay) {
    return 'أرسل عبر إنستا باي'
  }
  return 'برجاء إتمام التحويل باستخدام البيانات أعلاه'
}

export function resolvePaymentMethodLabel(paymentMethod) {
  return paymentMethod === 'cash' ? 'الدفع عند الاستلام (كاش)' : 'محفظة إلكترونية / إنستا باي'
}

export const paymentInstructions = [
  'قم بتحويل إجمالي مبلغ الطلب إلى رقم المحفظة الموضح أعلاه.',
  'التقط صورة واضحة لرسالة تأكيد المعاملة الناجحة.',
  'قم بارسال الصورة الخاصة بالتحويل عبر واتساب مع رقم الطلب.',
]
