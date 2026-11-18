export function AccountProfileForm({ editForm, onCancel, onInputChange, onSave }) {
    return (
        <form onSubmit={onSave} className="account-form">
            <div className="account-form-grid">
                <div className="account-form-group">
                    <label htmlFor="name">الاسم الكامل</label>
                    <input
                        type="text"
                        id="name"
                        name="name"
                        value={editForm.name}
                        onChange={onInputChange}
                        required
                    />
                </div>
                <div className="account-form-group">
                    <label htmlFor="email">البريد الإلكتروني</label>
                    <input
                        type="email"
                        id="email"
                        name="email"
                        value={editForm.email}
                        disabled
                        style={{ direction: 'ltr', textAlign: 'right', opacity: 0.6 }}
                    />
                </div>
                <div className="account-form-group">
                    <label htmlFor="phone">رقم الهاتف</label>
                    <input
                        type="text"
                        id="phone"
                        name="phone"
                        value={editForm.phone}
                        onChange={onInputChange}
                        required
                        style={{ direction: 'ltr', textAlign: 'right' }}
                    />
                </div>
            </div>
            <div className="account-form-actions">
                <button type="submit" className="account-btn-primary">
                    حفظ التغييرات
                </button>
                <button type="button" onClick={onCancel} className="account-btn-secondary">
                    إلغاء
                </button>
            </div>
        </form>
    )
}
