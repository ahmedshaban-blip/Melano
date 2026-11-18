import { useState } from 'react'
import { createEmptyAddressForm } from '../services/accountAddressUtils.js'

/**
 * UI state for the shipping-address book: the add/edit modal, the draft form,
 * and the pending-delete id.
 */
export function useAccountAddressesState() {
    const [addressModalOpen, setAddressModalOpen] = useState(false)
    const [editingAddress, setEditingAddress] = useState(null)
    const [addressForm, setAddressForm] = useState(createEmptyAddressForm)
    const [addressToDeleteId, setAddressToDeleteId] = useState(null)

    return {
        addressModalOpen,
        setAddressModalOpen,
        editingAddress,
        setEditingAddress,
        addressForm,
        setAddressForm,
        addressToDeleteId,
        setAddressToDeleteId,
    }
}
