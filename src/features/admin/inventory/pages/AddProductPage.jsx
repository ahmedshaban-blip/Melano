import { useNavigate } from 'react-router-dom'
import { useProductForm } from '../hooks/useProductForm.js'
import { ProductFormFields } from '../components/ProductFormFields.jsx'
import { ProductImageUpload } from '../components/ProductImageUpload.jsx'
import { AddProductPageHeader } from './add-product/AddProductPageHeader.jsx'
import { AddProductPageBanners } from './add-product/AddProductPageBanners.jsx'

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
    storeMinStockLevel,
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
      <AddProductPageHeader
        isEditMode={isEditMode}
        saveStatus={saveStatus}
        onCancel={() => navigate('/admin/inventory')}
        onSubmit={productFormSubmitted}
      />

      <AddProductPageBanners isLoadingProduct={isLoadingProduct} errorMessage={errorMessage} />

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
          storeMinStockLevel={storeMinStockLevel}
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
