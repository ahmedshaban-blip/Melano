import AddressModal from './components/shipping/AddressModal.jsx'
import DeleteAddressConfirmDialog from './components/shipping/DeleteAddressConfirmDialog.jsx'
import SavedAddressesList from './components/shipping/SavedAddressesList.jsx'
import ShippingAddressDisplay from './components/shipping/ShippingAddressDisplay.jsx'
import ShippingAddressEditor from './components/shipping/ShippingAddressEditor.jsx'

export default function ShippingForm({
  user,
  addresses,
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
  handleSelectAddress,
  handleOpenAddAddress,
  handleOpenEditAddress,
  handleSaveAddress,
  handleDeleteAddress,
  handleConfirmDeleteAddress,
}) {
  const hasSelectedSavedCard = Boolean(user && addresses?.length > 0 && selectedAddressId)

  return (
    <>
      <section className="payment-address" aria-labelledby="shipping-address-title">
        <h2 id="shipping-address-title">عنوان الشحن</h2>

        {user && (
          <SavedAddressesList
            addresses={addresses}
            selectedAddressId={selectedAddressId}
            onSelectAddress={handleSelectAddress}
            onOpenAddAddress={handleOpenAddAddress}
            onOpenEditAddress={handleOpenEditAddress}
            onDeleteAddress={handleDeleteAddress}
          />
        )}

        {isEditingAddress ? (
          <ShippingAddressEditor
            addressForm={addressForm}
            setAddressForm={setAddressForm}
            onToggleEdit={() => setIsEditingAddress(false)}
          />
        ) : (
          !hasSelectedSavedCard && (
            <ShippingAddressDisplay
              addressForm={addressForm}
              onToggleEdit={() => setIsEditingAddress(true)}
            />
          )
        )}
      </section>

      {addressModalOpen && (
        <AddressModal
          editingAddress={editingAddress}
          addressModalForm={addressModalForm}
          setAddressModalForm={setAddressModalForm}
          onClose={() => setAddressModalOpen(false)}
          onSubmit={handleSaveAddress}
        />
      )}
      {addressToDeleteId && (
        <DeleteAddressConfirmDialog
          onCancel={() => setAddressToDeleteId(null)}
          onConfirm={handleConfirmDeleteAddress}
        />
      )}
    </>
  )
}