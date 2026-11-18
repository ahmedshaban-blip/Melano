export const primaryNavLinks = [
  { href: '/', label: 'الرئيسية', end: true }, { href: '/collection', label: 'المنتجات' },
  { href: '/offers', label: 'التخفيضات' }, { href: '/categories', label: 'الفئات' }, { href: '/brands', label: 'العلامات التجارية' },
]

export function navLinkClass({ isActive }) { return isActive ? 'home-nav__active' : undefined }
