import { useState, useEffect, useCallback } from 'react'
import { customerRows, customerFromRow, createCustomer, deleteCustomer, createAdminUser } from '../../../account/index.js'

export function useClientsData({ pageSize: initialPageSize = 10 } = {}) {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [totalCount, setTotalCount] = useState(0)
  const [hasMore, setHasMore] = useState(false)

  const [searchTerm, setSearchTerm] = useState('')
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'client',
    phone: '',
    address: '',
    status: 'نشط'
  })

  const fetchClients = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await customerRows({ page, pageSize })
      const rows = Array.isArray(result) ? result : (result.rows || [])
      const mapped = rows.map((row, idx) => customerFromRow(row, page * pageSize + idx))
      // Incremental loading: append each server page to the already-loaded rows
      // so the table grows as the user scrolls. Page 0 (or any refetch after a
      // reset) replaces the list to avoid duplicating rows.
      setClients((prev) => (page === 0 ? mapped : [...prev, ...mapped]))
      setTotalCount(Array.isArray(result) ? mapped.length : (result.totalCount ?? mapped.length))
      setHasMore(Array.isArray(result) ? false : Boolean(result.hasMore))
    } catch (err) {
      console.error('Error fetching clients:', err)
      setError('حدث خطأ أثناء تحميل بيانات العملاء.')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize])

  useEffect(() => {
    // جلب أولي من نظام خارجي (Supabase) عند التركيب — external sync, not render-derived state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchClients()
  }, [fetchClients])

  const totalClients = totalCount || clients.length
  const activeClients = clients.filter(c => c.status === 'نشط').length
  const newClients = clients.filter(c => c.isNew).length
  const vipClients = clients.filter(c => c.orders >= 5).length

  const filteredClients = clients.filter((client) => {
    const term = searchTerm.toLowerCase()
    return (
      client.name.toLowerCase().includes(term) ||
      client.email.toLowerCase().includes(term) ||
      client.phone.includes(term)
    )
  })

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

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleAddSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name || !formData.email) {
      alert('يرجى إدخال الاسم والبريد الإلكتروني.')
      return
    }
    if (formData.role === 'admin') {
      if (!formData.password || formData.password.length < 6) {
        alert('يرجى إدخال كلمة مرور لا تقل عن 6 أحرف لحساب المسؤول.')
        return
      }
    }
    setIsSubmitting(true)
    try {
      let newRow
      if (formData.role === 'admin') {
        newRow = await createAdminUser(formData)
      } else {
        newRow = await createCustomer(formData)
      }
      const newClient = customerFromRow(newRow, clients.length)
      setClients([newClient, ...clients])
      setIsAddOpen(false)
      setFormData({ name: '', email: '', password: '', role: 'client', phone: '', address: '', status: 'نشط' })
    } catch (err) {
      console.error('Error creating client:', err)
      alert(err.message || 'حدث خطأ أثناء إضافة العميل/المسؤول. يرجى المحاولة مرة أخرى.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const openDetails = (client) => {
    setSelectedClient(client)
    setIsDetailsOpen(true)
  }

  const formatSpent = (raw) => {
    return `${Number(raw).toLocaleString('ar-EG')} جنيه`
  }

  return {
    clients,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    page,
    setPage,
    pageSize,
    setPageSize,
    totalCount,
    hasMore,
    isAddOpen,
    setIsAddOpen,
    selectedClient,
    setSelectedClient,
    isDetailsOpen,
    setIsDetailsOpen,
    isSubmitting,
    formData,
    totalClients,
    activeClients,
    newClients,
    vipClients,
    filteredClients,
    handleDeleteClient,
    handleInputChange,
    handleAddSubmit,
    openDetails,
    formatSpent,
  }
}
