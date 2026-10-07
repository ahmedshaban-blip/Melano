import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchSearchInsights } from '../../../search/index.js'
import { normalizeArabic } from '../../../catalog/index.js'
import { fetchActiveProductTitles } from '../services/searchInsightsProductService.js'
import { removeAvailabilityRequestChannel } from '../../../availability/index.js'
import { fetchAvailabilityRequests, subscribeToAvailabilityRequests, updateAvailabilityRequest } from '../../../availability/index.js'

export function useSearchInsightsData() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [insights, setInsights] = useState({
    metrics: { searches: 0, zeroResults: 0, resultClicks: 0, cartAdditions: 0 },
    queries: [],
  })
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [period, setPeriod] = useState('30-days')
  const [queryFilter, setQueryFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortBy, setSortBy] = useState('zero-results')
  const [activeTab, setActiveTab] = useState(() => searchParams.get('tab') === 'requests' ? 'requests' : 'insights')
  const [requests, setRequests] = useState([])
  const [requestStatus, setRequestStatus] = useState('new')
  const [requestError, setRequestError] = useState('')
  const [products, setProducts] = useState([])
  const [linkedProductIds, setLinkedProductIds] = useState({})
  const [modalData, setModalData] = useState(null)
  const [modalProductSearch, setModalProductSearch] = useState('')
  const [tableProductSearches, setTableProductSearches] = useState({})
  const [copiedRequestId, setCopiedRequestId] = useState(null)
  const [toastMessage, setToastMessage] = useState('')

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

  const loadRequests = useCallback(async () => {
    try {
      setRequestError('')
      setRequests(await fetchAvailabilityRequests(requestStatus))
    } catch (error) {
      setRequestError(error.message || 'تعذر تحميل طلبات الإبلاغ.')
    }
  }, [requestStatus])

  useEffect(() => {
    let isMounted = true

    fetchSearchInsights(period)
      .then((result) => {
        if (isMounted) setInsights(result)
      })
      .catch((error) => {
        if (isMounted) setErrorMessage(error.message || 'تعذر تحميل بيانات البحث.')
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })

    return () => { isMounted = false }
  }, [period])

  useEffect(() => {
    if (activeTab !== 'requests') return undefined
    // جلب أولي من نظام خارجي (Supabase) + اشتراك realtime — external sync.
    // setState داخل callback الاشتراك مشروع؛ السطر التالي للجلب الأولي فقط.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadRequests()
    const channel = subscribeToAvailabilityRequests(loadRequests)
    return () => { removeAvailabilityRequestChannel(channel) }
  }, [activeTab, loadRequests])

  useEffect(() => {
    if (activeTab !== 'requests' || products.length > 0) return
    fetchActiveProductTitles()
      .then(({ data, error }) => { if (!error) setProducts(data || []) })
  }, [activeTab, products.length])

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

  const selectTab = (tab) => {
    setActiveTab(tab)
    if (tab === 'requests') {
      setSearchParams({ tab: 'requests' })
    } else {
      setSearchParams({})
    }
  }

  const filteredQueries = useMemo(() => {
    const normalizedFilter = normalizeArabic(queryFilter)
    return insights.queries
      .filter((insight) => (
        !normalizedFilter || insight.normalizedQuery.includes(normalizedFilter)
      ))
      .filter((insight) => {
        if (statusFilter === 'zero-results') return insight.zeroResultsCount > 0
        if (statusFilter === 'engaged') return insight.resultClicks > 0 || insight.cartAdditions > 0
        return true
      })
      .sort((first, second) => {
        if (sortBy === 'most-searched') {
          return second.searchCount - first.searchCount || new Date(second.lastSearchedAt) - new Date(first.lastSearchedAt)
        }
        if (sortBy === 'newest') {
          return new Date(second.lastSearchedAt) - new Date(first.lastSearchedAt)
        }
        return second.zeroResultsCount - first.zeroResultsCount
          || second.searchCount - first.searchCount
          || new Date(second.lastSearchedAt) - new Date(first.lastSearchedAt)
      })
  }, [insights.queries, queryFilter, sortBy, statusFilter])

  return {
    insights,
    isLoading,
    errorMessage,
    period,
    setPeriod,
    queryFilter,
    setQueryFilter,
    statusFilter,
    setStatusFilter,
    sortBy,
    setSortBy,
    activeTab,
    setActiveTab,
    requests,
    requestStatus,
    setRequestStatus,
    requestError,
    products,
    linkedProductIds,
    setLinkedProductIds,
    modalData,
    setModalData,
    modalProductSearch,
    setModalProductSearch,
    tableProductSearches,
    setTableProductSearches,
    copiedRequestId,
    toastMessage,
    handleCopyPhone,
    openUpdateModal,
    handleModalSubmit,
    selectTab,
    filteredQueries,
  }
}
