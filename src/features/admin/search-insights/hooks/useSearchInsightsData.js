import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSearchInsightsQueries } from './useSearchInsightsQueries.js'
import { useAvailabilityRequests } from './useAvailabilityRequests.js'
import { useAvailabilityRequestTools } from './useAvailabilityRequestTools.js'

export function useSearchInsightsData() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState(() => searchParams.get('tab') === 'requests' ? 'requests' : 'insights')

  const queries = useSearchInsightsQueries()
  const availability = useAvailabilityRequests(activeTab)
  const tools = useAvailabilityRequestTools({
    activeTab,
    loadRequests: availability.loadRequests,
    setRequestError: availability.setRequestError,
  })

  const selectTab = (tab) => {
    setActiveTab(tab)
    if (tab === 'requests') {
      setSearchParams({ tab: 'requests' })
    } else {
      setSearchParams({})
    }
  }

  return {
    insights: queries.insights,
    isLoading: queries.isLoading,
    errorMessage: queries.errorMessage,
    period: queries.period,
    setPeriod: queries.setPeriod,
    queryFilter: queries.queryFilter,
    setQueryFilter: queries.setQueryFilter,
    statusFilter: queries.statusFilter,
    setStatusFilter: queries.setStatusFilter,
    sortBy: queries.sortBy,
    setSortBy: queries.setSortBy,
    activeTab,
    setActiveTab,
    requests: availability.requests,
    requestStatus: availability.requestStatus,
    setRequestStatus: availability.setRequestStatus,
    requestError: availability.requestError,
    products: tools.products,
    linkedProductIds: tools.linkedProductIds,
    setLinkedProductIds: tools.setLinkedProductIds,
    modalData: tools.modalData,
    setModalData: tools.setModalData,
    modalProductSearch: tools.modalProductSearch,
    setModalProductSearch: tools.setModalProductSearch,
    tableProductSearches: tools.tableProductSearches,
    setTableProductSearches: tools.setTableProductSearches,
    copiedRequestId: tools.copiedRequestId,
    toastMessage: tools.toastMessage,
    handleCopyPhone: tools.handleCopyPhone,
    openUpdateModal: tools.openUpdateModal,
    handleModalSubmit: tools.handleModalSubmit,
    selectTab,
    filteredQueries: queries.filteredQueries,
  }
}
