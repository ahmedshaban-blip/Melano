import { productImageUrlFallback } from '../../../catalog/index.js'
import { isValidHttpUrl } from './productFormUrl.js'

/** The two raw image input handlers: URL typing and file selection. */
export function useProductFormImageInput({ externalImageUrl, setExternalImageUrl, uploadedImageFile, setUploadedImageFile, setImagePreviewUrl }) {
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

    const maxSizeBytes = 5 * 1024 * 1024
    if (selectedFile.size > maxSizeBytes) {
      alert('حجم الصورة كبير جداً. الحد الأقصى المسموح به هو 5 ميجابايت.')
      e.target.value = ''
      setUploadedImageFile(null)
      setImagePreviewUrl(externalImageUrl || productImageUrlFallback())
      return
    }

    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedMimeTypes.includes(selectedFile.type)) {
      alert('نوع الملف غير مدعوم. يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP أو GIF.')
      e.target.value = ''
      setUploadedImageFile(null)
      setImagePreviewUrl(externalImageUrl || productImageUrlFallback())
      return
    }

    setUploadedImageFile(selectedFile)
    const reader = new FileReader()
    reader.onloadend = () => {
      setImagePreviewUrl(reader.result)
    }
    reader.readAsDataURL(selectedFile)
  }

  return { externalImageChanged, imageFileSelected }
}
