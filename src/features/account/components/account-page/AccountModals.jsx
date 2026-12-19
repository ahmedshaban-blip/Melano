import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { OrderTrackerModal } from '../../../orders/index.js'
import { AddressModal } from '../AddressModal.jsx'
import { DeleteAddressModal } from '../DeleteAddressModal.jsx'

export function AccountModals({ addressState, onReorder, onSelectOrder, selectedOrder }) {
    const {
        addressModalOpen,
        addressForm,
        editingAddress,
        setAddressForm,
        setAddressModalOpen,
        addressToDeleteId,
        setAddressToDeleteId,
        handleSaveAddress,
        handleConfirmDeleteAddress,
    } = addressState

    const hasOpenModal = Boolean(selectedOrder || addressModalOpen || addressToDeleteId)

    useEffect(() => {
        if (!hasOpenModal) return undefined
        const handleKeyDown = (event) => {
            if (event.key !== 'Escape') return
            if (addressToDeleteId) setAddressToDeleteId(null)
            else if (addressModalOpen) setAddressModalOpen(false)
            else if (selectedOrder) onSelectOrder(null)
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [addressModalOpen, addressToDeleteId, hasOpenModal, onSelectOrder, selectedOrder, setAddressModalOpen, setAddressToDeleteId])

    if (!hasOpenModal) return null

    return createPortal(
        <>
            {selectedOrder && (
                <OrderTrackerModal
                    order={selectedOrder}
                    onClose={() => onSelectOrder(null)}
                    onReorder={onReorder}
                />
            )}
            {addressModalOpen && (
                <AddressModal
                    addressForm={addressForm}
                    editingAddress={editingAddress}
                    onChangeAddressForm={setAddressForm}
                    onClose={() => setAddressModalOpen(false)}
                    onSave={handleSaveAddress}
                />
            )}
            {addressToDeleteId && (
                <DeleteAddressModal
                    onCancel={() => setAddressToDeleteId(null)}
                    onConfirm={handleConfirmDeleteAddress}
                />
            )}
        </>,
        document.body
    )
}
