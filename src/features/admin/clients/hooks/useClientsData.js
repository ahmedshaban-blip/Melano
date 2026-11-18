import { useClientsList } from './useClientsList.js'
import { useClientForm } from './useClientForm.js'
import { useClientDetails } from './useClientDetails.js'

export function useClientsData({ pageSize: initialPageSize = 10 } = {}) {
  const list = useClientsList({ pageSize: initialPageSize })
  const form = useClientForm({ clients: list.clients, setClients: list.setClients })
  const details = useClientDetails({ clients: list.clients, setClients: list.setClients })

  return {
    clients: list.clients,
    loading: list.loading,
    error: list.error,
    searchTerm: list.searchTerm,
    setSearchTerm: list.setSearchTerm,
    page: list.page,
    setPage: list.setPage,
    pageSize: list.pageSize,
    setPageSize: list.setPageSize,
    totalCount: list.totalCount,
    hasMore: list.hasMore,
    isAddOpen: form.isAddOpen,
    setIsAddOpen: form.setIsAddOpen,
    selectedClient: details.selectedClient,
    setSelectedClient: details.setSelectedClient,
    isDetailsOpen: details.isDetailsOpen,
    setIsDetailsOpen: details.setIsDetailsOpen,
    isSubmitting: form.isSubmitting,
    formData: form.formData,
    totalClients: list.totalClients,
    activeClients: list.activeClients,
    newClients: list.newClients,
    vipClients: list.vipClients,
    filteredClients: list.filteredClients,
    handleDeleteClient: details.handleDeleteClient,
    handleInputChange: form.handleInputChange,
    handleAddSubmit: form.handleAddSubmit,
    openDetails: details.openDetails,
    formatSpent: details.formatSpent,
  }
}
