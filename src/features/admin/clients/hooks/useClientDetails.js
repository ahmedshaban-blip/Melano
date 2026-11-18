import { useState } from 'react'
import { deleteCustomer } from '../../../account/index.js'

/**
 * Client details drawer state + delete/open handlers.
 */
export function useClientDetails({ clients, setClients }) {
  const [selectedClient, setSelectedClient] = useState(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  const handleDeleteClient = async (id, name) => {
    if (!confirm(`هل أنت متأكد من حذف العميل "${name}" من سجلات الشركة؟`)) return
    try {
      await deleteCustomer(id)
      setClients(clients.filter((c) => c.id !== id))
      if (selectedClient && selectedClient.id === id) {
        setIsDetailsOpen(false)
        setSelectedClient(null)
      }
    } catch (err) {
      console.error('Error deleting client:', err)
      alert('حدث خطأ أثناء حذف العميل. يرجى المحاولة مرة أخرى.')
    }
  }

  const openDetails = (client) => {
    setSelectedClient(client)
    setIsDetailsOpen(true)
  }

  const formatSpent = (raw) => {
    return `${Number(raw).toLocaleString('ar-EG')} جنيه`
  }

  return { selectedClient, setSelectedClient, isDetailsOpen, setIsDetailsOpen, handleDeleteClient, openDetails, formatSpent }
}
