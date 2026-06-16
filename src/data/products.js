export const products = [
  {
    id: 'luminous-silk-serum',
    brand: 'MILANO',
    title: 'سيروم الحرير المضيء',
    price: 620,
    imageUrl:
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'عبوة سيروم عناية بالبشرة بتصميم فاخر',
    badge: 'إصدار محدود',
  },
  {
    id: 'velvet-rose-cream',
    brand: 'MILANO',
    title: 'كريم الورد المخملي',
    price: 480,
    imageUrl:
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'كريم تجميل مع مستحضرات عناية فاخرة',
    badge: 'جديد',
  },
  {
    id: 'golden-hour-palette',
    brand: 'MILANO',
    title: 'لوحة ظلال الساعة الذهبية',
    price: 740,
    imageUrl:
      'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=80',
    imageAlt: 'لوحة ظلال مكياج بألوان دافئة وفاخرة',
    badge: 'الأكثر طلباً',
  },
]

export const featuredProduct = products[0]

export function formatCurrency(amount) {
  return new Intl.NumberFormat('ar-EG', {
    style: 'currency',
    currency: 'EGP',
    maximumFractionDigits: 0,
  }).format(amount)
}
