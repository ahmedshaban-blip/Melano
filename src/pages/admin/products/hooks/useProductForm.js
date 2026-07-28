import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  createProduct,
  productFormFromRow,
  productImageUrlFallback,
  productRow,
  updateProduct,
  uploadedProductImageUrl,
} from '../../../../services/productService.js'

export const defaultBrandOptions = [
  'شيجلام',
  'فيكتوريا سيكريت',
  'باث اند بودي',
  'لوريال',
]

export const customBrandOptionValue = '__custom_brand__'

export function isValidHttpUrl(url) {
  if (!url) return true
  try {
    const parsedUrl = new URL(url)
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:'
  } catch {
    return false
  }
}

export function useProductForm() {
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
    minStockLevel: '5',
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
      if (!isEditMode) return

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
      setFormData({ ...formData, brand: '' })
      return
    }
    setIsCustomBrand(false)
    setFormData({ ...formData, brand: value })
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

  const productFormSubmitted = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (externalImageUrl && !isValidHttpUrl(externalImageUrl)) {
      setErrorMessage('رابط الصورة الخارجية غير صحيح. يجب أن يبدأ بـ http:// أو https://')
      return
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

  return {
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
  }
}
