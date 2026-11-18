import { useEffect, useState } from 'react'
import { fetchActiveProductTitles } from '../services/searchInsightsProductService.js'
import { updateAvailabilityRequest } from '../../../availability/index.js'

/**
 * Availability-request admin tooling: product list for linking, per-row product
 * searches, the update modal and its submit handler.
 */
export function useAvailabilityRequestTools({ activeTab, loadRequests, setRequestError }) {
  const [products, setProducts] = useState([])
  const [linkedProductIds, setLinkedProductIds] = useState({})
  const [modalData, setModalData] = useState(null)
  const [modalProductSearch, setModalProductSearch] = useState('')
  const [tableProductSearches, setTableProductSearches] = useState({})
  const [copiedRequestId, setCopiedRequestId] = useState(null)
  const [toastMessage, setToastMessage] = useState('')

  useEffect(() => {
    if (activeTab !== 'requests' || products.length > 0) return
    fetchActiveProductTitles()
      .then(({ data, error }) => { if (!error) setProducts(data || []) })
  }, [activeTab, products.length])

  const handleCopyPhone = (requestId, phone) => {
    navigator.clipboard?.writeText(phone)
    setCopiedRequestId(requestId)
    setToastMessage('تم نسخ رقم الهاتف بنجاح!')
    setTimeout(() => {
      setCopiedRequestId(null)
    }, 2000)
    setTimeout(() => {
      setToastMessage('')
    }, 3000)
  }

  const openUpdateModal = (request, targetStatus) => {
    setModalProductSearch('')
    setModalData({
      request,
      nextStatus: targetStatus || request.status || 'new',
      notes: request.internal_notes || '',
      linkedProductId: linkedProductIds[request.id] || request.linked_product_id || '',
      closeReason: request.close_reason || 'customer_cancelled'
    })
  }

  const handleModalSubmit = async (e) => {
    e.preventDefault()
    if (!modalData) return
    const { request, nextStatus, notes, linkedProductId, closeReason } = modalData

    try {
      setRequestError('')
      await updateAvailabilityRequest({
        id: request.id,
        status: nextStatus,
        linkedProductId: linkedProductId || null,
        closeReason: nextStatus === 'closed' ? closeReason : null,
        notes: notes || ''
      })
      setModalData(null)
      setModalProductSearch('')
      setToastMessage('تم تحديث حالة الطلب بنجاح!')
      setTimeout(() => setToastMessage(''), 3000)
      await loadRequests()
    } catch (error) {
      setRequestError(error.message || 'تعذر تحديث الطلب.')
    }
  }

  return {
    products, linkedProductIds, setLinkedProductIds,
    modalData, setModalData, modalProductSearch, setModalProductSearch,
    tableProductSearches, setTableProductSearches, copiedRequestId, toastMessage,
    handleCopyPhone, openUpdateModal, handleModalSubmit,
  }
}
