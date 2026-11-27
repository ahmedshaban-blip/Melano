export function ProductPricingSection({ formData, inputChanged, storeMinStockLevel }) {
  return (
    <section className="form-section-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <span className="material-symbols-outlined text-primary" style={{ fontSize: '24px' }}>payments</span>
        <h3 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>التسعير والمخزون</h3>
      </div>

      <div className="form-row form-row--pricing" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label className="font-label-md text-on-surface-variant">السعر النهائي للبيع (ج.م)</label>
          <input
            className="form-input"
            placeholder="0.00"
            type="number"
            step="0.01"
            name="price"
            value={formData.price}
            onChange={inputChanged}
            required
          />
        </div>

        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label className="font-label-md text-on-surface-variant">السعر قبل الخصم (ج.م)</label>
          <input
            className="form-input"
            placeholder="0.00"
            type="number"
            step="0.01"
            name="originalPrice"
            value={formData.originalPrice}
            onChange={inputChanged}
          />
        </div>

        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label className="font-label-md text-on-surface-variant">الكمية في المخزن</label>
          <input
            className="form-input"
            placeholder="100"
            type="number"
            name="quantity"
            value={formData.quantity}
            onChange={inputChanged}
          />
        </div>

        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label className="font-label-md text-on-surface-variant">حد أمان المخزون (للتنبيهات)</label>
          <input
            className="form-input"
            placeholder={String(storeMinStockLevel ?? 5)}
            type="number"
            name="minStockLevel"
            value={formData.minStockLevel ?? ''}
            onChange={inputChanged}
          />
          <small className="text-on-surface-variant">اتركه فاضي لوراثة حد أمان المتجر ({storeMinStockLevel ?? 5} قطعة).</small>
        </div>
      </div>
    </section>
  )
}
