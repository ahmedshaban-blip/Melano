export const FIXED_NOW = '2026-01-15T10:30:00.000Z'

export const customerUser = {
  id: '11111111-1111-4111-8111-111111111111',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'sara@example.com',
  phone: '201012345678',
  app_metadata: { provider: 'email', providers: ['email'], role: 'customer' },
  user_metadata: { full_name: 'سارة أحمد', role: 'customer' },
  created_at: '2025-06-10T09:00:00.000Z',
}

export const adminUser = {
  ...customerUser,
  id: '22222222-2222-4222-8222-222222222222',
  email: 'admin@melano.test',
  app_metadata: { provider: 'email', providers: ['email'], role: 'admin' },
  user_metadata: { full_name: 'مديرة ميلانو', role: 'admin', is_admin: true },
}

export const products = [
  {
    id: 'rose-serum',
    title: 'سيروم الورد الإيطالي',
    brand: 'Milano Heritage',
    category: 'العناية بالبشرة',
    description: 'سيروم مرطب بخلاصة الورد يمنح البشرة إشراقة ونعومة فائقة.',
    price: 420,
    original_price: 520,
    quantity: 18,
    min_stock_level: 5,
    collection: 'مجموعة الورد',
    status: 'نشط',
    tags: ['الأكثر مبيعاً'],
    image_urls: ['/images/categories/skincare.png'],
    created_at: '2026-01-10T10:00:00.000Z',
    updated_at: '2026-01-10T10:00:00.000Z',
  },
  {
    id: 'velvet-lipstick',
    title: 'أحمر شفاه مخملي',
    brand: 'Milano Color',
    category: 'المكياج',
    description: 'لون غني وثابت بلمسة مخملية مريحة.',
    price: 275,
    original_price: 330,
    quantity: 4,
    min_stock_level: 5,
    collection: 'مجموعة المساء',
    status: 'نشط',
    tags: ['جديد'],
    image_urls: ['/images/categories/makeup.png'],
    created_at: '2026-01-08T10:00:00.000Z',
    updated_at: '2026-01-08T10:00:00.000Z',
  },
  {
    id: 'amber-perfume',
    title: 'عطر العنبر الملكي',
    brand: 'Milano Parfums',
    category: 'العطور',
    description: 'مزيج دافئ من العنبر والفانيليا يدوم طويلاً.',
    price: 690,
    original_price: null,
    quantity: 9,
    min_stock_level: 5,
    collection: 'مجموعة العطور',
    status: 'نشط',
    tags: ['حصري'],
    image_urls: ['/images/categories/fragrance.png'],
    created_at: '2026-01-05T10:00:00.000Z',
    updated_at: '2026-01-05T10:00:00.000Z',
  },
  {
    id: 'hair-mask',
    title: 'ماسك الشعر المغذي',
    brand: 'Milano Care',
    category: 'العناية بالشعر',
    description: 'عناية عميقة للشعر الجاف والمتضرر.',
    price: 310,
    original_price: null,
    quantity: 12,
    min_stock_level: 5,
    collection: 'العناية اليومية',
    status: 'نشط',
    tags: [],
    image_urls: ['/images/categories/haircare.jpg'],
    created_at: '2026-01-03T10:00:00.000Z',
    updated_at: '2026-01-03T10:00:00.000Z',
  },
]

export const customer = {
  id: customerUser.id,
  full_name: 'سارة أحمد',
  email: customerUser.email,
  phone: '01012345678',
  address: '12 شارع النيل، الدقي، الجيزة',
  avatar_initials: 'س أ',
  loyalty_tier: 'ذهبي',
  created_at: '2025-06-10T09:00:00.000Z',
}

export const orders = [
  {
    id: 'order-1',
    order_number: 'MLN-1042',
    customer_id: customer.id,
    status: 'processing',
    payment_method: 'cash',
    shipping_address: '12 شارع النيل، الدقي، الجيزة',
    total_amount: 470,
    placed_at: '2026-01-14T08:15:00.000Z',
    created_at: '2026-01-14T08:15:00.000Z',
    customers: customer,
    order_items: [
      {
        id: 'item-1',
        product_id: products[0].id,
        product_name: products[0].title,
        quantity: 1,
        unit_price: 420,
        image_url: products[0].image_urls[0],
      },
    ],
  },
  {
    id: 'order-2',
    order_number: 'MLN-1039',
    customer_id: customer.id,
    status: 'delivered',
    payment_method: 'wallet',
    shipping_address: '12 شارع النيل، الدقي، الجيزة',
    total_amount: 585,
    placed_at: '2026-01-09T15:45:00.000Z',
    created_at: '2026-01-09T15:45:00.000Z',
    customers: customer,
    order_items: [
      {
        id: 'item-2',
        product_id: products[1].id,
        product_name: products[1].title,
        quantity: 2,
        unit_price: 275,
        image_url: products[1].image_urls[0],
      },
    ],
  },
]

export const cartRows = [
  {
    id: 'cart-1',
    user_id: customer.id,
    product_id: products[0].id,
    quantity: 1,
    selected: true,
    created_at: '2026-01-15T08:00:00.000Z',
    products: products[0],
  },
]

export const settings = [
  ['shipping_fee', '50'],
  ['cod_fee', '15'],
  ['customer_service_phone', '01013857887'],
  ['free_shipping_threshold', '750'],
  ['free_shipping_active', 'true'],
  ['payment_wallet_number', '01013857887'],
  ['payment_instapay_address', 'melano@instapay'],
  ['payment_instapay_phone', '01013857887'],
].map(([key, value]) => ({ key, value }))

export const notifications = [
  {
    id: 'notification-1',
    activity_id: 'order-order-1',
    title: 'طلب جديد',
    desc_content: 'تم استلام الطلب MLN-1042',
    type: 'orders',
    is_read: false,
    created_at: '2026-01-15T10:20:00.000Z',
  },
]
