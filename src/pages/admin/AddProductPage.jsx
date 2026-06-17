import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'

export default function AddProductPage() {
  const navigate = useNavigate()

  // Form states
  const [formData, setFormData] = useState({
    title: '',
    category: 'العناية بالبشرة',
    brand: 'Milano Heritage',
    description: '',
    price: '',
    originalPrice: '',
    quantity: '100',
    sku: '',
    collection: 'مجموعة الصيف',
    status: 'نشط'
  })

  // Dynamic tags state
  const [tags, setTags] = useState(['نباتي', 'طبيعي', 'فاخر'])
  const [tagInput, setTagInput] = useState('')

  // Submit/Saving state
  const [saveStatus, setSaveStatus] = useState('idle') // idle | saving | success

  // Handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const handleAddTag = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      const trimmed = tagInput.trim()
      if (trimmed && !tags.includes(trimmed)) {
        setTags([...tags, trimmed])
        setTagInput('')
      }
    }
  }

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove))
  }

  const handleSaveProduct = (e) => {
    e.preventDefault()
    if (!formData.title) {
      alert('يرجى كتابة اسم المنتج.')
      return
    }
    if (!formData.price) {
      alert('يرجى تحديد سعر المنتج.')
      return
    }

    setSaveStatus('saving')

    // Simulate saving process
    setTimeout(() => {
      setSaveStatus('success')
      setTimeout(() => {
        // Redirect back to inventory page
        navigate('/admin/inventory')
      }, 1500)
    }, 1200)
  }

  return (
    <AdminLayout>
      {/* Page Header */}
      <header className="dashboard-header" style={{ marginBottom: '40px' }}>
        <div>
          <nav className="eyebrow-label" style={{ display: 'flex', gap: '8px', fontSize: '12px', marginBottom: '8px', textTransform: 'none' }}>
            <span>المنتجات</span>
            <span>/</span>
            <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>إضافة منتج جديد</span>
          </nav>
          <h2>إضافة منتج جديد</h2>
        </div>
        <div className="header-actions">
          <button 
            className="action-btn" 
            style={{ padding: '12px 24px', backgroundColor: 'transparent', border: '1px solid var(--color-outline)' }}
            onClick={() => navigate('/admin/inventory')}
            disabled={saveStatus !== 'idle'}
          >
            إلغاء
          </button>
          
          <button 
            className="save-product-btn"
            onClick={handleSaveProduct}
            disabled={saveStatus !== 'idle'}
            style={
              saveStatus === 'success' 
                ? { backgroundColor: '#15803d', color: '#ffffff' } 
                : {}
            }
          >
            {saveStatus === 'idle' && 'حفظ المنتج'}
            {saveStatus === 'saving' && 'جاري الحفظ...'}
            {saveStatus === 'success' && 'تم الحفظ بنجاح'}
          </button>
        </div>
      </header>

      {/* Grid Layout for Form Sections */}
      <form onSubmit={handleSaveProduct} className="add-product-grid">
        {/* Main Column */}
        <div className="add-product-main-col">
          {/* Section 1: Basic Information */}
          <section className="form-section-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <span className="material-symbols-outlined text-primary" style={{ fontSize: '24px' }}>edit_note</span>
              <h3 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>المعلومات الأساسية</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="font-label-md text-on-surface-variant">اسم المنتج</label>
                <input 
                  className="form-input" 
                  placeholder="مثال: أحمر شفاه ميلانو بريميوم" 
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label className="font-label-md text-on-surface-variant">القسم</label>
                  <select 
                    className="form-input"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    <option value="العناية بالبشرة">العناية بالبشرة</option>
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
                    value={formData.brand}
                    onChange={handleInputChange}
                  >
                    <option value="Milano Heritage">Milano Heritage</option>
                    <option value="Luce di Milano">Luce di Milano</option>
                    <option value="Luxe Essentials">Luxe Essentials</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="font-label-md text-on-surface-variant">الوصف</label>
                <textarea 
                  className="form-input" 
                  placeholder="اكتب وصفاً تفصيلياً للمنتج ومكوناته..." 
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  style={{ height: '144px', resize: 'none' }}
                />
              </div>
            </div>
          </section>

          {/* Section 2: Pricing & Stock */}
          <section className="form-section-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <span className="material-symbols-outlined text-primary" style={{ fontSize: '24px' }}>payments</span>
              <h3 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>التسعير والمخزون</h3>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="font-label-md text-on-surface-variant">السعر الحالي (€)</label>
                <input 
                  className="form-input" 
                  placeholder="0.00" 
                  type="number"
                  step="0.01"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="font-label-md text-on-surface-variant">السعر قبل الخصم (€)</label>
                <input 
                  className="form-input" 
                  placeholder="0.00" 
                  type="number"
                  step="0.01"
                  name="originalPrice"
                  value={formData.originalPrice}
                  onChange={handleInputChange}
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
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="font-label-md text-on-surface-variant">SKU (رمز المنتج)</label>
                <input 
                  className="form-input" 
                  placeholder="MIL-LP-001" 
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Secondary Column */}
        <div className="add-product-side-col">
          {/* Section 3: Media */}
          <section className="form-section-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <span className="material-symbols-outlined text-primary" style={{ fontSize: '24px' }}>image</span>
              <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>صور المنتج</h3>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Main Upload Block */}
              <div className="luxury-media-upload-area" onClick={() => alert('محاكاة اختيار صور المنتج...')}>
                <div 
                  className="upload-overlay-img"
                  style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDQyYNMUfRScJCA4pYpHsABehHzV8bGAPOuQKPV3IF8nggL34pTQB0k2ML4MtYjmQyaE3ToJQlWfvXi54GFcSLwpmJibvaveFdYDC9Y4aNd8pQFnlvGpg9zFlnbQzjRNxFyQyZEmIYXWl6xdVAC9961fwkT8ZIijWXbziMY1PJlh3-tWpwEijH9fv_ioZKWoMUyV5POwHAZUeLUcICQyrOUvVukn2Fl5Zevh4g9YgS80SS8KnxB6jvWUyhx5JG_beNRrsHcpHQFOgA')" }}
                ></div>
                <div className="upload-content">
                  <span className="material-symbols-outlined upload-icon">cloud_upload</span>
                  <p>اسحب وأفلت الصور هنا</p>
                  <p className="sub-p">PNG, JPG حتى 10 ميجابايت</p>
                  <button type="button" className="action-btn" style={{ marginTop: '16px', backgroundColor: '#ffffff', border: '1px solid var(--color-outline-variant)' }}>
                    اختيار ملف
                  </button>
                </div>
              </div>

              {/* Small Slots */}
              <div className="thumbnails-grid">
                <div className="thumbnail-slot" onClick={() => alert('إضافة صورة فرعية 1')}>
                  <span className="material-symbols-outlined">add</span>
                </div>
                <div className="thumbnail-slot" onClick={() => alert('إضافة صورة فرعية 2')}>
                  <span className="material-symbols-outlined">add</span>
                </div>
                <div className="thumbnail-slot" onClick={() => alert('إضافة صورة فرعية 3')}>
                  <span className="material-symbols-outlined">add</span>
                </div>
              </div>
            </div>
          </section>

          {/* Section 4: Organization */}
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
                  onChange={handleInputChange}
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
                  onKeyDown={handleAddTag}
                />
                
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
                  {tags.map((tag) => (
                    <span className="tag-pill" key={tag}>
                      {tag}
                      <button type="button" onClick={() => handleRemoveTag(tag)}>
                        <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>close</span>
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Section 5: Status */}
          <section className="form-section-card" style={{ padding: '24px' }}>
            <label className="font-label-md text-on-surface-variant" style={{ display: 'block', marginBottom: '16px', fontWeight: '500' }}>حالة المنتج</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <label className="radio-label" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer' }}>
                <input 
                  type="radio" 
                  name="status"
                  value="نشط"
                  checked={formData.status === 'نشط'}
                  onChange={handleInputChange}
                  style={{ accentColor: 'var(--color-primary)', width: '16px', height: '16px', marginTop: '4px' }}
                />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span className="font-label-md" style={{ color: 'var(--color-on-surface)', fontWeight: '600' }}>نشط</span>
                  <span style={{ fontSize: '11px', color: 'var(--color-outline)' }}>سيتم عرض المنتج في المتجر فوراً</span>
                </div>
              </label>

              <label className="radio-label" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer' }}>
                <input 
                  type="radio" 
                  name="status"
                  value="مسودة"
                  checked={formData.status === 'مسودة'}
                  onChange={handleInputChange}
                  style={{ accentColor: 'var(--color-primary)', width: '16px', height: '16px', marginTop: '4px' }}
                />
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span className="font-label-md" style={{ color: 'var(--color-on-surface)', fontWeight: '600' }}>مسودة</span>
                  <span style={{ fontSize: '11px', color: 'var(--color-outline)' }}>حفظ كمسودة للتعديل لاحقاً</span>
                </div>
              </label>
            </div>
          </section>
        </div>
      </form>
    </AdminLayout>
  )
}
