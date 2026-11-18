import { AccountProfileDisplay } from './account-overview/AccountProfileDisplay.jsx'
import { AccountProfileForm } from './account-overview/AccountProfileForm.jsx'

export function AccountOverview({ editForm, isEditing, onCancel, onEdit, onInputChange, onSave, profile }) {
    return (
        <section className="account-info-card">
            <div className="account-info-header">
                <h2>المعلومات الشخصية</h2>
                {!isEditing && (
                    <button onClick={onEdit} className="account-edit-btn">
                        <span className="material-symbols-outlined">edit</span>
                        <span>تعديل الملف الشخصي</span>
                    </button>
                )}
            </div>

            {isEditing ? (
                <AccountProfileForm
                    editForm={editForm}
                    onCancel={onCancel}
                    onInputChange={onInputChange}
                    onSave={onSave}
                />
            ) : (
                <AccountProfileDisplay profile={profile} />
            )}
        </section>
    )
}
