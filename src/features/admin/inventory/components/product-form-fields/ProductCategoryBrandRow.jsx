import { defaultBrandOptions, customBrandOptionValue } from '../../hooks/productFormConstants.js'

export function ProductCategoryBrandRow({ formData, inputChanged, isCustomBrand, brandSelectionChanged }) {
  return (
    <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
      <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <label className="font-label-md text-on-surface-variant">القسم</label>                <select
          className="form-input"
          name="category"
          value={formData.category}
          onChange={inputChanged}
        >
          <option value="العناية بالبشرة">العناية بالبشرة</option>
          <option value="العناية بالشعر">العناية بالشعر</option>
          <option value="مستلزمات الأطفال">مستلزمات الأطفال</option>
          <option value="مكياج">المكياج</option>
          <option value="عطور">العطور</option>
          <option value="إكسسوارات">الإكسسوارات</option>
        </select>
      </div>

      <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <label className="font-label-md text-on-surface-variant">العلامة التجارية</label>
        <select
          className="form-input"
          name="brand"
          value={isCustomBrand ? customBrandOptionValue : formData.brand}
          onChange={brandSelectionChanged}
        >
          {defaultBrandOptions.map((brand) => (
            <option key={brand} value={brand}>{brand}</option>
          ))}
          <option value={customBrandOptionValue}>إدخال براند جديد كتابة</option>
        </select>

        {isCustomBrand ? (
          <input
            className="form-input"
            placeholder="اكتب اسم البراند الجديد"
            type="text"
            name="brand"
            value={formData.brand}
            onChange={inputChanged}
            required
          />
        ) : null}
      </div>
    </div>
  )
}
