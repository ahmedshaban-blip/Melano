import { normalizeArabic } from '../../catalog/index.js'

export function AvailabilityRequestProductCell({
  request,
  tableProductSearches,
  setTableProductSearches,
  linkedProductIds,
  setLinkedProductIds,
  products,
}) {
  return (
    <td data-label="المنتج المرتبط">
      {request.products?.title ? (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--color-on-surface)', fontWeight: '500' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '0.95rem', color: 'var(--color-primary)' }} aria-hidden="true">link</span>
          {request.products.title}
        </span>
      ) : (
        request.status === 'available' ? 'غير محدد' : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxWidth: '200px' }}>
            <input
              type="text"
              placeholder="بحث في المنتجات..."
              value={tableProductSearches[request.id] || ''}
              onChange={(e) => setTableProductSearches(current => ({ ...current, [request.id]: e.target.value }))}
              style={{ padding: '4px 8px', fontSize: '0.75rem', border: '1px solid var(--color-outline-variant)', borderRadius: 'var(--radius-sm)' }}
            />
            <select
              value={linkedProductIds[request.id] || ''}
              onChange={(event) => setLinkedProductIds((current) => ({ ...current, [request.id]: event.target.value }))}
              style={{ padding: '4px 8px', border: '1px solid var(--color-outline-variant)', borderRadius: 'var(--radius-md)' }}
            >
              <option value="">اختياري عند التوفر</option>
              {products
                .filter((product) => {
                  const term = tableProductSearches[request.id] || ''
                  return !term || normalizeArabic(product.title).includes(normalizeArabic(term))
                })
                .map((product) => (
                  <option key={product.id} value={product.id}>{product.title}</option>
                ))
              }
            </select>
          </div>
        )
      )}
    </td>
  )
}
