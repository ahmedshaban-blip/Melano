import { useState, useEffect, useCallback } from 'react'
import { customerRows, customerFromRow, createCustomer, deleteCustomer, createAdminUser } from '../../../../services/customerService.js'

export function useClientsData() {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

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
      const rows = await customerRows()
      const mapped = rows.map((row, idx) => customerFromRow(row, idx))
      setClients(mapped)
    } catch (err) {
      console.error('Error fetching clients:', err)
      setError('حدث خطأ أثناء تحميل بيانات العملاء.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchClients()
  }, [fetchClients])

  const totalClients = clients.length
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
