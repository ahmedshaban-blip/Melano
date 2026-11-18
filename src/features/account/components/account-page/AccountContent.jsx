import { AccountAddressesSection } from '../AccountAddressesSection.jsx'
import { AccountOrdersSection } from '../AccountOrdersSection.jsx'
import { AccountOverview } from '../AccountOverview.jsx'

export function AccountContent({ activeSection, addressState, onSectionChange, onSelectOrder, profileState }) {
    const {
        editForm,
        isEditing,
        setIsEditing,
        handleCancel,
        handleInputChange,
        handleSave,
        profile,
        orders,
    } = profileState

    const {
        userAddresses,
        handleOpenAddAddress,
        handleDeleteAddress,
        handleOpenEditAddress,
    } = addressState

    return (
        <div className="account-content">
            {activeSection === 'all' && (
                <AccountOverview
                    editForm={editForm}
                    isEditing={isEditing}
                    onCancel={handleCancel}
                    onEdit={() => setIsEditing(true)}
                    onInputChange={handleInputChange}
                    onSave={handleSave}
                    profile={profile}
                />
            )}

            {(activeSection === 'all' || activeSection === 'orders') && (
                <AccountOrdersSection
                    activeSection={activeSection}
                    onSectionChange={onSectionChange}
                    onSelectOrder={onSelectOrder}
                    orders={orders}
                />
            )}

            {(activeSection === 'all' || activeSection === 'addresses') && (
                <AccountAddressesSection
                    addresses={userAddresses}
                    onAddAddress={handleOpenAddAddress}
                    onDeleteAddress={handleDeleteAddress}
                    onEditAddress={handleOpenEditAddress}
                />
            )}
        </div>
    )
}
