import { useNavigate } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { useProductForm } from './products/hooks/useProductForm.js'
import { ProductFormFields } from './products/components/ProductFormFields.jsx'
import { ProductImageUpload } from './products/components/ProductImageUpload.jsx'

const saveMessages = {
  idle: 'حفظ المنتج',
  saving: 'جاري الحفظ...',
  success: 'تم الحفظ بنجاح',
}

export default function AddProductPage() {
  const navigate = useNavigate()
  const {
    isEditMode,
    formData,
    tags,
    tagInput,
    setTagInput,
    externalImageUrl,
    uploadedImageFile,
    imagePreviewUrl,
    errorMessage,
    isLoadingProduct,
    isCustomBrand,
    saveStatus,
    inputChanged,
    brandSelectionChanged,
    tagSubmitted,
    tagRemoved,
    externalImageChanged,
    imageFileSelected,
    productFormSubmitted,
  } = useProductForm()

  return (
    <AdminLayout>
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
            onClick={productFormSubmitted}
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

      <form onSubmit={productFormSubmitted} className="add-product-grid" style={isLoadingProduct ? { opacity: 0.6, pointerEvents: 'none' } : undefined}>
        <ProductFormFields
          formData={formData}
          inputChanged={inputChanged}
          isCustomBrand={isCustomBrand}
          brandSelectionChanged={brandSelectionChanged}
          tags={tags}
          tagInput={tagInput}
          setTagInput={setTagInput}
          tagSubmitted={tagSubmitted}
          tagRemoved={tagRemoved}
        />

        <div className="add-product-side-col">
          <ProductImageUpload
            imagePreviewUrl={imagePreviewUrl}
            imageFileSelected={imageFileSelected}
            externalImageUrl={externalImageUrl}
            externalImageChanged={externalImageChanged}
            uploadedImageFile={uploadedImageFile}
          />
        </div>
      </form>
    </AdminLayout>
  )
}
