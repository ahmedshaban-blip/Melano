export function ProductOrganizationSection({ formData, inputChanged, tags, tagInput, setTagInput, tagSubmitted, tagRemoved }) {
  return (
    <section className="form-section-card" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <span className="material-symbols-outlined text-primary" style={{ fontSize: '24px' }}>label</span>
        <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>التنظيم</h3>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label className="font-label-md text-on-surface-variant">المجموعات</label>
          <select
            className="form-input"
            name="collection"
            value={formData.collection}
            onChange={inputChanged}
          >
            <option value="مجموعة الصيف">مجموعة الصيف</option>
            <option value="إصدار محدود">إصدار محدود</option>
            <option value="الأكثر مبيعاً">الأكثر مبيعاً</option>
          </select>
        </div>

        <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label className="font-label-md text-on-surface-variant">الوسوم</label>
          <input
            className="form-input"
            placeholder="اضغط Enter للإضافة"
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={tagSubmitted}
          />

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
            {tags.map((tag) => (
              <span className="tag-pill" key={tag}>
                {tag}
                <button type="button" onClick={() => tagRemoved(tag)}>
                  <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>close</span>
                </button>
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
