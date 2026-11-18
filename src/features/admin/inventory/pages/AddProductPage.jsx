import { useNavigate } from 'react-router-dom'
import { useProductForm } from '../hooks/useProductForm.js'
import { ProductFormFields } from '../components/ProductFormFields.jsx'
import { ProductImageUpload } from '../components/ProductImageUpload.jsx'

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
    imageCheckStatus,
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
    <>
      <header className="dashboard-header">
        <div>
          <h2>{isEditMode ? 'تعديل بيانات المنتج' : 'إضافة منتج جديد'}</h2>
        </div>
        <div className="header-actions">
          <button
            className="action-btn action-btn--ghost"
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
                ? { backgroundColor: 'var(--color-success, #1e7e34)', color: '#ffffff' }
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
        <div role="alert" className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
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
            imageCheckStatus={imageCheckStatus}
          />
        </div>
      </form>
    </>
  )
}
