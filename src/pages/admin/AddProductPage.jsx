import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import {
  createProduct,
  productFormFromRow,
  productImageUrlFallback,
  productRow,
  updateProduct,
  uploadedProductImageUrl,
} from '../../services/productService.js'

const saveMessages = {
  idle: 'حفظ المنتج',
  saving: 'جاري الحفظ...',
  success: 'تم الحفظ بنجاح',
}

const defaultBrandOptions = [
  'شيجلام',
  'فيكتوريا سيكريت',
  'باث اند بودي',
  'لوريال',
]

const customBrandOptionValue = '__custom_brand__'

function imageSourceType(uploadedImageFile, externalImageUrl) {
  if (uploadedImageFile && externalImageUrl) {
    return 'mixed'
  }

  if (uploadedImageFile) {
    return 'upload'
  }

  if (externalImageUrl) {
    return 'external_url'
  }

  return 'none'
}

function isValidHttpUrl(url) {
  if (!url) {
    return true
  }

  try {
    const parsedUrl = new URL(url)
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:'
  } catch {
    return false
  }
}

export default function AddProductPage() {
  const navigate = useNavigate()
  const { productId } = useParams()
  const isEditMode = Boolean(productId)

  const [formData, setFormData] = useState({
    title: '',
    category: 'العناية بالبشرة',
    brand: 'شيجلام',
    description: '',
    price: '',
    originalPrice: '',
    quantity: '100',
    collection: 'مجموعة الصيف',
    status: 'نشط'
  })

  const [tags, setTags] = useState(['نباتي', 'طبيعي', 'فاخر'])
  const [tagInput, setTagInput] = useState('')
  const [externalImageUrl, setExternalImageUrl] = useState('')
  const [uploadedImageFile, setUploadedImageFile] = useState(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState(productImageUrlFallback())
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoadingProduct, setIsLoadingProduct] = useState(isEditMode)
  const [isCustomBrand, setIsCustomBrand] = useState(false)

  const [saveStatus, setSaveStatus] = useState('idle')

  useEffect(() => {
    let isMounted = true

    async function loadProductForEdit() {
      if (!isEditMode) {
        return
      }

      try {
        const existingProduct = await productRow(productId)

        if (isMounted) {
          const firstImageUrl = existingProduct.image_urls?.[0] || ''
          const existingProductForm = productFormFromRow(existingProduct)
          setFormData(existingProductForm)
          setIsCustomBrand(!defaultBrandOptions.includes(existingProductForm.brand))
          setTags(existingProduct.tags || [])
          setExternalImageUrl(firstImageUrl)
          setImagePreviewUrl(firstImageUrl || productImageUrlFallback())
        }
      } catch (productLoadError) {
        if (isMounted) {
          setErrorMessage(productLoadError.message || 'تعذر تحميل بيانات المنتج.')
        }
      } finally {
        if (isMounted) {
          setIsLoadingProduct(false)
        }
      }
    }

    loadProductForEdit()

    return () => {
      isMounted = false
    }
  }, [isEditMode, productId])

  const inputChanged = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value
    })
  }

  const brandSelectionChanged = (e) => {
    const { value } = e.target

    if (value === customBrandOptionValue) {
      setIsCustomBrand(true)
      setFormData({
        ...formData,
        brand: '',
      })
      return
    }

    setIsCustomBrand(false)
    setFormData({
      ...formData,
      brand: value,
    })
  }

  const tagSubmitted = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      const trimmed = tagInput.trim()
      if (trimmed && !tags.includes(trimmed)) {
        setTags([...tags, trimmed])
        setTagInput('')
      }
    }
  }

  const tagRemoved = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove))
  }

  const externalImageChanged = (e) => {
    const imageUrl = e.target.value.trim()
    setExternalImageUrl(imageUrl)

    if (isValidHttpUrl(imageUrl) && imageUrl) {
      setImagePreviewUrl(imageUrl)
    }

    if (!imageUrl && !uploadedImageFile) {
      setImagePreviewUrl(productImageUrlFallback())
    }
  }

  const imageFileSelected = (e) => {
    const selectedFile = e.target.files?.[0]

    if (!selectedFile) {
      setUploadedImageFile(null)
      setImagePreviewUrl(externalImageUrl || productImageUrlFallback())
      return
    }

    // Validate file size (max 5MB)
    const maxSizeBytes = 5 * 1024 * 1024
    if (selectedFile.size > maxSizeBytes) {
      alert('حجم الصورة كبير جداً. الحد الأقصى المسموح به هو 5 ميجابايت.')
      e.target.value = '' // Reset file input
      setUploadedImageFile(null)
      setImagePreviewUrl(externalImageUrl || productImageUrlFallback())
      return
    }

    // Validate file type (image only)
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedMimeTypes.includes(selectedFile.type)) {
      alert('نوع الملف غير مدعوم. يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP أو GIF.')
      e.target.value = '' // Reset file input
      setUploadedImageFile(null)
      setImagePreviewUrl(externalImageUrl || productImageUrlFallback())
      return
    }

    setUploadedImageFile(selectedFile)
    setImagePreviewUrl(URL.createObjectURL(selectedFile))
  }

  const imageUrlsForSave = async () => {
    const savedImageUrls = []

    if (externalImageUrl.trim()) {
      savedImageUrls.push(externalImageUrl.trim())
    }

    if (uploadedImageFile) {
      savedImageUrls.push(await uploadedProductImageUrl(uploadedImageFile))
    }

    return savedImageUrls
  }

  const productFormForSave = async () => ({
    ...formData,
    tags,
    imageUrls: await imageUrlsForSave(),
    imageSourceType: imageSourceType(uploadedImageFile, externalImageUrl.trim()),
  })

  const saveProduct = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (!formData.title.trim()) {
      setErrorMessage('يرجى كتابة اسم المنتج.')
      return
    }

    if (!formData.price) {
      setErrorMessage('يرجى تحديد سعر المنتج.')
      return
    }

    if (!formData.brand.trim()) {
      setErrorMessage('يرجى اختيار العلامة التجارية أو كتابة اسم براند جديد.')
      return
    }



    if (!isValidHttpUrl(externalImageUrl.trim())) {
      setErrorMessage('رابط الصورة يجب أن يبدأ بـ http أو https.')
      return
    }

    setSaveStatus('saving')

    try {
      const productForm = await productFormForSave()

      if (isEditMode) {
        await updateProduct(productId, productForm)
      } else {
        await createProduct(productForm)
      }

      setSaveStatus('success')
      setTimeout(() => {
        navigate('/admin/inventory')
      }, 1500)
    } catch (productSaveError) {
      setSaveStatus('idle')
      setErrorMessage(productSaveError.message || 'تعذر حفظ المنتج في قاعدة البيانات.')
    }
  }

  return (
    <AdminLayout>
      {/* Page Header */}
      <header className="dashboard-header" style={{ marginBottom: '40px' }}>
        <div>
          <nav className="eyebrow-label" style={{ display: 'flex', gap: '8px', fontSize: '12px', marginBottom: '8px', textTransform: 'none' }}>
            <span>المنتجات</span>
            <span>/</span>
            <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{isEditMode ? 'تعديل المنتج' : 'إضافة منتج جديد'}</span>
          </nav>
          <h2>{isEditMode ? 'تعديل بيانات المنتج' : 'إضافة منتج جديد'}</h2>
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
            onClick={saveProduct}
            disabled={saveStatus !== 'idle'}
            style={
              saveStatus === 'success'
                ? { backgroundColor: '#15803d', color: '#ffffff' }
                : {}
            }
          >
            {isEditMode && saveStatus === 'idle' ? 'تحديث المنتج' : saveMessages[saveStatus]}
          </button>
        </div>
      </header>

      {isLoadingProduct ? (
        <div className="luxury-dashboard-card" style={{ marginBottom: '24px', padding: '16px' }}>
          جاري تحميل بيانات المنتج من قاعدة البيانات...
        </div>
      ) : null}

      {errorMessage ? (
        <div className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
          {errorMessage}
        </div>
      ) : null}

      <form onSubmit={saveProduct} className="add-product-grid" style={isLoadingProduct ? { opacity: 0.6, pointerEvents: 'none' } : undefined}>
        <div className="add-product-main-col">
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
                  onChange={inputChanged}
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

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="font-label-md text-on-surface-variant">الوصف</label>
                <textarea
                  className="form-input"
                  placeholder="اكتب وصفاً تفصيلياً للمنتج ومكوناته..."
                  name="description"
                  value={formData.description}
                  onChange={inputChanged}
                  style={{ height: '144px', resize: 'none' }}
                />
              </div>
            </div>
          </section>

          <section className="form-section-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <span className="material-symbols-outlined text-primary" style={{ fontSize: '24px' }}>payments</span>
              <h3 style={{ fontSize: '20px', fontWeight: '600', margin: 0 }}>التسعير والمخزون</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="font-label-md text-on-surface-variant">السعر الحالي (ج.م)</label>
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


            </div>
          </section>
        </div>

        <div className="add-product-side-col">
          <section className="form-section-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <span className="material-symbols-outlined text-primary" style={{ fontSize: '24px' }}>image</span>
              <h3 style={{ fontSize: '18px', fontWeight: '600', margin: 0 }}>صور المنتج</h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <label className="luxury-media-upload-area" htmlFor="product-image-file" style={{ cursor: 'pointer' }}>
                <div
                  className="upload-overlay-img"
                  style={{ backgroundImage: `url('${imagePreviewUrl}')` }}
                ></div>
                <div className="upload-content">
                  <span className="material-symbols-outlined upload-icon">cloud_upload</span>
                  <p>اسحب وأفلت الصور هنا</p>
                  <p className="sub-p">PNG, JPG حتى 10 ميجابايت</p>
                  <span className="action-btn" style={{ marginTop: '16px', backgroundColor: '#ffffff', border: '1px solid var(--color-outline-variant)' }}>
                    اختيار ملف
                  </span>
                </div>
              </label>
              <input
                id="product-image-file"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={imageFileSelected}
                style={{ display: 'none' }}
              />

              <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label className="font-label-md text-on-surface-variant">رابط صورة من الإنترنت</label>
                <input
                  className="form-input"
                  placeholder="https://example.com/product.jpg"
                  type="url"
                  value={externalImageUrl}
                  onChange={externalImageChanged}
                />
              </div>

              {uploadedImageFile ? (
                <p className="text-on-surface-variant font-body-md" style={{ margin: 0 }}>
                  الملف المختار: {uploadedImageFile.name}
                </p>
              ) : null}

              <div className="thumbnails-grid">
                <div className="thumbnail-slot">
                  <span className="material-symbols-outlined">add</span>
                </div>
                <div className="thumbnail-slot">
                  <span className="material-symbols-outlined">add</span>
                </div>
                <div className="thumbnail-slot">
                  <span className="material-symbols-outlined">add</span>
                </div>
              </div>
            </div>
          </section>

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

          <section className="form-section-card" style={{ padding: '24px' }}>
            <label className="font-label-md text-on-surface-variant" style={{ display: 'block', marginBottom: '16px', fontWeight: '500' }}>حالة المنتج</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <label className="radio-label" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="status"
                  value="نشط"
                  checked={formData.status === 'نشط'}
                  onChange={inputChanged}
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
                  onChange={inputChanged}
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
