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

    return (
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
        </>
    )
}
