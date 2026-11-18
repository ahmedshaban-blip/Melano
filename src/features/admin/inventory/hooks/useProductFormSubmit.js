import { createProduct, updateProduct, uploadedProductImageUrl } from '../../../catalog/index.js'
import {
  IMAGE_UNREACHABLE_MESSAGE,
  PRODUCT_IMAGE_FIXED_CHANNEL,
  verifyImageDisplays,
} from '../services/imageUrlVerification.js'
import { publishToChannel } from '../../../../shared/utils/crossTabSync.js'
import { isValidHttpUrl } from './productFormUrl.js'

/** Builds the final payload and submits it (create or update). */
export function useProductFormSubmit({ isEditMode, productId, navigate, fields, image, status }) {
  const { formData, tags } = fields
  const { externalImageUrl, uploadedImageFile, setImageCheckResult } = image
  const { setErrorMessage, setSaveStatus } = status

  const productFormSubmitted = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (externalImageUrl && !isValidHttpUrl(externalImageUrl)) {
      setErrorMessage('رابط الصورة الخارجية غير صحيح. يجب أن يبدأ بـ http:// أو https://')
      return
    }

    // Final, authoritative check for a remote link: an uploaded file replaces
    // the URL, so it is exempt. Verified at save time because the debounced
    // check may not have finished, and because the admin may submit quickly.
    if (!uploadedImageFile && externalImageUrl.trim()) {
      const verification = await verifyImageDisplays(externalImageUrl)
      if (!verification.ok) {
        setImageCheckResult({ url: externalImageUrl.trim(), ok: false })
        setErrorMessage(IMAGE_UNREACHABLE_MESSAGE)
        return
      }
      setImageCheckResult({ url: externalImageUrl.trim(), ok: true })
    }

    setSaveStatus('saving')

    try {
      let finalImageUrl = externalImageUrl.trim()
      if (uploadedImageFile) {
        finalImageUrl = await uploadedProductImageUrl(uploadedImageFile)
      }

      const imageUrls = finalImageUrl ? [finalImageUrl] : []

      const fullProductForm = {
        ...formData,
        tags,
        imageUrls,
        imageSourceType: uploadedImageFile ? 'upload' : 'external_url',
      }

      if (isEditMode) {
        await updateProduct(productId, fullProductForm)
        // Tell any open audit tab this product is fixed, so it drops the row
        // without re-scanning. The save path already refused a hostile link, so
        // reaching here means the saved image displays.
        publishToChannel(PRODUCT_IMAGE_FIXED_CHANNEL, { productId })
      } else {
        await createProduct(fullProductForm)
      }

      setSaveStatus('success')

      setTimeout(() => {
        navigate('/admin/inventory')
      }, 1000)
    } catch (productSaveError) {
      setSaveStatus('idle')
      setErrorMessage(productSaveError.message || 'تعذر حفظ بيانات المنتج في قاعدة البيانات.')
    }
  }

  return { productFormSubmitted }
}
