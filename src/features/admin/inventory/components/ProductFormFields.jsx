import { ProductBasicInfoSection } from './product-form-fields/ProductBasicInfoSection.jsx'
import { ProductPricingSection } from './product-form-fields/ProductPricingSection.jsx'
import { ProductOrganizationSection } from './product-form-fields/ProductOrganizationSection.jsx'
import { ProductStatusSection } from './product-form-fields/ProductStatusSection.jsx'

export function ProductFormFields({
  formData,
  inputChanged,
  isCustomBrand,
  brandSelectionChanged,
  tags,
  tagInput,
  setTagInput,
  tagSubmitted,
  tagRemoved,
  storeMinStockLevel,
}) {
  return (
    <>
      <div className="add-product-main-col">
        <ProductBasicInfoSection
          formData={formData}
          inputChanged={inputChanged}
          isCustomBrand={isCustomBrand}
          brandSelectionChanged={brandSelectionChanged}
        />
        <ProductPricingSection
          formData={formData}
          inputChanged={inputChanged}
          storeMinStockLevel={storeMinStockLevel}
        />
      </div>

      <div className="add-product-side-col">
        <ProductOrganizationSection
          formData={formData}
          inputChanged={inputChanged}
          tags={tags}
          tagInput={tagInput}
          setTagInput={setTagInput}
          tagSubmitted={tagSubmitted}
          tagRemoved={tagRemoved}
        />
        <ProductStatusSection formData={formData} inputChanged={inputChanged} />
      </div>
    </>
  )
}
