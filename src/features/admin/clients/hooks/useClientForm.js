import { useState } from 'react'
import { createCustomer, createAdminUser, customerFromRow } from '../../../account/index.js'

function createEmptyForm() {
  return { name: '', email: '', password: '', role: 'client', phone: '', address: '', status: 'نشط' }
}

/**
 * Add-client/admin modal state + submit handler.
 */
export function useClientForm({ clients, setClients }) {
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState(createEmptyForm())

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
      setFormData(createEmptyForm())
    } catch (err) {
      console.error('Error creating client:', err)
      alert(err.message || 'حدث خطأ أثناء إضافة العميل/المسؤول. يرجى المحاولة مرة أخرى.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return { isAddOpen, setIsAddOpen, isSubmitting, formData, handleInputChange, handleAddSubmit }
}
