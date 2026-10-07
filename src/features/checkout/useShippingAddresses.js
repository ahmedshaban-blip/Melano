import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabaseClient.js'

export const generateAddressId = () => `address-${Date.now()}`

function readGuestAddress() {
  const saved = localStorage.getItem('melano_guest_address')
  if (saved) {
    try {
      const parsed = JSON.parse(saved)
      return {
        name: parsed.name || '',
        phone: parsed.phone || '',
        address: parsed.address || '',
      }
    } catch {
      // Ignore malformed guest address payloads.
    }
  }
  return { name: '', phone: '', address: '' }
}

function hasCompleteGuestAddress() {
  const saved = localStorage.getItem('melano_guest_address')
  if (saved) {
    try {
      const parsed = JSON.parse(saved)
      if (parsed.address && parsed.phone && parsed.name) {
        return true
      }
    } catch {
      // Ignore malformed guest address payloads.
    }
  }
  return false
}

export function useShippingAddresses({ user, isLoadingSession }) {
  const [addresses, setAddresses] = useState([])
  const [selectedAddressId, setSelectedAddressId] = useState(null)
  const [addressModalOpen, setAddressModalOpen] = useState(false)
  const [editingAddress, setEditingAddress] = useState(null)
  const [addressModalForm, setAddressModalForm] = useState({
    title: '',
    recipient: '',
    street: '',
    city: 'القاهرة',
    phone: '',
    isDefault: false,
  })
  const [addressToDeleteId, setAddressToDeleteId] = useState(null)

  const [addressForm, setAddressForm] = useState(readGuestAddress)
  const [isEditingAddress, setIsEditingAddress] = useState(() => !hasCompleteGuestAddress())
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    if (isLoadingSession) return

    if (user) {
      supabase
        .from('customers')
        .select('full_name, phone, address')
        .eq('id', user.id)
        .maybeSingle()
        .then(({ data, error }) => {
          if (!error && data) {
            const rawAddress = data.address || ''
            let parsedAddresses = []
            if (rawAddress.trim().startsWith('[')) {
              try {
                parsedAddresses = JSON.parse(rawAddress)
              } catch (e) {
                console.error(e)
              }
            } else if (rawAddress && rawAddress !== '-') {
              parsedAddresses = [
                {
                  id: 'default',
                  title: 'عنوان الشحن الافتراضي',
                  recipient: data.full_name || '',
                  street: rawAddress,
                  city: 'مصر',
                  phone: data.phone || '',
                  isDefault: true,
                },
              ]
            }

            setAddresses(parsedAddresses)

            const defaultAddress = parsedAddresses.find((a) => a.isDefault) || parsedAddresses[0]
            if (defaultAddress) {
              setSelectedAddressId(defaultAddress.id)
              setAddressForm({
                name: defaultAddress.recipient,
                phone: defaultAddress.phone,
                address: `${defaultAddress.street}, ${defaultAddress.city}`,
              })
              setIsEditingAddress(false)
            } else {
              setAddressForm({
                name: data.full_name || '',
                phone: data.phone || '',
                address: '',
              })
              setIsEditingAddress(true)
            }
          }
        })
    }
  }, [isLoadingSession, user])

  const handleSelectAddress = (address) => {
    setSelectedAddressId(address.id)
    setAddressForm({
      name: address.recipient,
      phone: address.phone,
      address: `${address.street}, ${address.city}`,
    })
    setIsEditingAddress(false)
  }

  const handleOpenAddAddress = () => {
    setEditingAddress(null)
    setAddressModalForm({
      title: '',
      recipient: user?.user_metadata?.full_name || addressForm.name || '',
      street: '',
      city: 'القاهرة',
      phone: addressForm.phone || '',
      isDefault: addresses.length === 0,
    })
    setAddressModalOpen(true)
  }

  const handleOpenEditAddress = (address, e) => {
    e.stopPropagation()
    setEditingAddress(address)
    setAddressModalForm({
      title: address.title,
      recipient: address.recipient,
      street: address.street,
      city: address.city,
      phone: address.phone,
      isDefault: address.isDefault,
    })
    setAddressModalOpen(true)
  }

  const handleSaveAddress = async (e) => {
    e.preventDefault()
    setErrorMessage('')

    if (!addressModalForm.recipient.trim() || !addressModalForm.street.trim() || !addressModalForm.phone.trim()) {
      setErrorMessage('يرجى ملء جميع الحقول المطلوبة للعنوان.')
      return
    }

    try {
      let updatedAddresses = [...addresses]
      let savedAddressId = ''

      if (editingAddress) {
        savedAddressId = editingAddress.id
        updatedAddresses = updatedAddresses.map((addr) => {
          if (addr.id === editingAddress.id) {
            return {
              ...addr,
              title: addressModalForm.title.trim() || 'عنوان شحن',
              recipient: addressModalForm.recipient.trim(),
              street: addressModalForm.street.trim(),
              city: addressModalForm.city.trim(),
              phone: addressModalForm.phone.trim(),
              isDefault: addressModalForm.isDefault,
            }
          }
          return addressModalForm.isDefault ? { ...addr, isDefault: false } : addr
        })
      } else {
        savedAddressId = generateAddressId()
        const newAddress = {
          id: savedAddressId,
          title: addressModalForm.title.trim() || 'عنوان شحن',
          recipient: addressModalForm.recipient.trim(),
          street: addressModalForm.street.trim(),
          city: addressModalForm.city.trim(),
          phone: addressModalForm.phone.trim(),
          isDefault: addressModalForm.isDefault,
        }

        if (newAddress.isDefault) {
          updatedAddresses = updatedAddresses.map((addr) => ({ ...addr, isDefault: false }))
        }
        updatedAddresses.push(newAddress)
      }

      if (updatedAddresses.length === 1) {
        updatedAddresses[0].isDefault = true
      }

      if (user) {
        await supabase
          .from('customers')
          .update({
            address: JSON.stringify(updatedAddresses),
          })
          .eq('id', user.id)
      }

      setAddresses(updatedAddresses)
      setAddressModalOpen(false)

      const savedAddressObj = updatedAddresses.find((a) => a.id === savedAddressId)
      if (savedAddressObj) {
        handleSelectAddress(savedAddressObj)
      }
    } catch (err) {
      setErrorMessage(err.message || 'تعذر حفظ العنوان.')
    }
  }

  const handleDeleteAddress = (addressId, e) => {
    e.stopPropagation()
    setAddressToDeleteId(addressId)
  }

  const handleConfirmDeleteAddress = async () => {
    if (!addressToDeleteId) return
    setErrorMessage('')

    try {
      let updatedAddresses = addresses.filter((addr) => addr.id !== addressToDeleteId)

      if (updatedAddresses.length > 0 && !updatedAddresses.some((addr) => addr.isDefault)) {
        updatedAddresses[0].isDefault = true
      }

      if (user) {
        await supabase
          .from('customers')
          .update({
            address: updatedAddresses.length > 0 ? JSON.stringify(updatedAddresses) : '-',
          })
          .eq('id', user.id)
      }

      setAddresses(updatedAddresses)

      if (selectedAddressId === addressToDeleteId) {
        const nextDefault = updatedAddresses.find((a) => a.isDefault) || updatedAddresses[0]
        if (nextDefault) {
          handleSelectAddress(nextDefault)
        } else {
          setSelectedAddressId(null)
          setAddressForm({ name: '', phone: '', address: '' })
          setIsEditingAddress(true)
        }
      }
      setAddressToDeleteId(null)
    } catch (err) {
      setErrorMessage(err.message || 'تعذر حذف العنوان.')
    }
  }

  return {
    addresses,
    setAddresses,
    selectedAddressId,
    addressModalOpen,
    setAddressModalOpen,
    editingAddress,
    addressModalForm,
    setAddressModalForm,
    addressToDeleteId,
    setAddressToDeleteId,
    addressForm,
    setAddressForm,
    isEditingAddress,
    setIsEditingAddress,
    errorMessage,
    setErrorMessage,
    handleSelectAddress,
    handleOpenAddAddress,
    handleOpenEditAddress,
    handleSaveAddress,
    handleDeleteAddress,
    handleConfirmDeleteAddress,
  }
}
