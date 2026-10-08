import { formatCurrency } from '../../catalog/index.js'

export function AccountOverview({ editForm, isEditing, onCancel, onEdit, onInputChange, onSave, profile }) {
  return (
    <div className="account-bento-grid">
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
        ) : (
          <div className="account-info-display">
            <div className="account-info-item">
              <span>الاسم الكامل</span>
              <p>{profile.name}</p>
            </div>
            <div className="account-info-item">
              <span>البريد الإلكتروني</span>
              <p style={{ direction: 'ltr', textAlign: 'right' }}>{profile.email}</p>
            </div>
            <div className="account-info-item">
              <span>رقم الهاتف</span>
              <p style={{ direction: 'ltr', textAlign: 'right' }}>{profile.phone}</p>
            </div>
            <div className="account-info-item">
              <span>تاريخ الانضمام</span>
              <p>{profile.joined}</p>
            </div>
          </div>
        )}
      </section>

      <section className="account-loyalty-card">
        <div className="loyalty-card-glow"></div>
        <div className="loyalty-card-content">
          <div className="loyalty-header">
            <h3>MELANO PRIVÉ</h3>
            <p>{profile.loyaltyTier || 'عضو Privé'}</p>
          </div>
          <div className="loyalty-stats">
            <div className="loyalty-points">
              <p className="points-number">{profile.orders}</p>
              <p className="points-label">إجمالي الطلبات</p>
            </div>
            <div className="loyalty-points">
              <p className="points-number">{formatCurrency(profile.spentRaw)}</p>
              <p className="points-label">إجمالي المشتريات</p>
            </div>
          </div>
        </div>
        <div className="loyalty-decor-icon">
          <span className="material-symbols-outlined">auto_awesome</span>
        </div>
      </section>
    </div>
  )
}
