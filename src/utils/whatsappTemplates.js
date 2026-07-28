/**
 * Utility to generate WhatsApp notification links and templates for order status updates.
 */

export function normalizePhoneForWhatsApp(phone) {
  if (!phone) return ''
  let cleaned = String(phone).replace(/\D/g, '')

  if (cleaned.startsWith('01')) {
    cleaned = '2' + cleaned
  } else if (!cleaned.startsWith('20') && cleaned.length === 10) {
    cleaned = '20' + cleaned
  }

  return cleaned
}

export function generateOrderWhatsAppMessage({ customerName, orderId, status, trackingNumber, trackingUrl }) {
  const name = customerName || 'عميلنا العزيز'
  const displayId = orderId ? (orderId.length > 12 ? orderId.slice(0, 8) : orderId) : ''
  const shortId = displayId ? `#${displayId}` : ''

  switch (status) {
    case 'تم الشحن':
    case 'قيد التوصيل':
      return `مرحباً ${name} 👋،\nتم تحديث حالة طلبك رقم ${shortId} لدى متجر ميلانو إلى: *${status}* 🚚.\n` +
        (trackingNumber ? `رقم التتبع: *${trackingNumber}*\n` : '') +
        (trackingUrl ? `يمكنك متابعة شحنتك من هنا: ${trackingUrl}\n` : '') +
        `شكراً لتسوقك من ميلانو مستحضرات التجميل! ✨`

    case 'مكتمل':
      return `مرحباً ${name} 👋،\nيسعدنا إبلاغك بأن طلبك رقم ${shortId} مكتمل وتسليمه بنجاح 🎉.\nنتمنى لك تجربة رائعة مع منتجات ميلانو! ✨`

    case 'ملغى':
      return `مرحباً ${name} 👋،\nنود إفادتك بأنه تم تغيير حالة طلبك رقم ${shortId} إلى: *ملغى*.\nإذا كان لديك أي استفسار يرجى التواصل معنا.`

    default:
      return `مرحباً ${name} 👋،\nنشكرك على طلبك رقم ${shortId} من متجر ميلانو.\nحالة الطلب الحالية هي: *${status || 'قيد التجهيز'}*.\nوسنوافيك بأي تحديثات فورية.`
  }
}

export function getWhatsAppUrl({ phone, customerName, orderId, status, trackingNumber, trackingUrl }) {
  const formattedPhone = normalizePhoneForWhatsApp(phone)
  const messageText = generateOrderWhatsAppMessage({ customerName, orderId, status, trackingNumber, trackingUrl })

  if (formattedPhone) {
    return `https://wa.me/${formattedPhone}?text=${encodeURIComponent(messageText)}`
  }

  return `https://wa.me/?text=${encodeURIComponent(messageText)}`
}
