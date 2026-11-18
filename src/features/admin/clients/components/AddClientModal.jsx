import { ClientTextField } from './clients-form/ClientTextField.jsx'
import { ClientRoleField } from './clients-form/ClientRoleField.jsx'
import { ClientFormActions } from './clients-form/ClientFormActions.jsx'

export function AddClientModal({
  isAddOpen,
  setIsAddOpen,
  formData,
  handleInputChange,
  handleAddSubmit,
  isSubmitting,
}) {
  if (!isAddOpen) return null

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      backgroundColor: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
    }}>
      <div style={{
        backgroundColor: 'var(--color-surface-container-lowest, #ffffff)',
        borderRadius: '16px', border: '1px solid rgba(210, 121, 175, 0.3)',
        width: '100%', maxWidth: '520px', padding: '24px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 'bold' }}>إضافة مستخدم / مسؤول جديد</h3>
          <button onClick={() => setIsAddOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <ClientRoleField value={formData.role} onChange={handleInputChange} />

          <ClientTextField label="الاسم الكامل *" name="name" required value={formData.name} onChange={handleInputChange} placeholder="مثال: أحمد محمود" />

          <ClientTextField label="البريد الإلكتروني *" name="email" type="email" required value={formData.email} onChange={handleInputChange} placeholder="name@example.com" />

          {formData.role === 'admin' && (
            <ClientTextField label="كلمة المرور للمسؤول *" name="password" type="password" required minLength={6} value={formData.password} onChange={handleInputChange} placeholder="6 أحرف على الأقل" />
          )}

          <ClientTextField label="رقم الهاتف" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="01012345678" />

          <ClientTextField label="العنوان (اختياري)" name="address" value={formData.address} onChange={handleInputChange} placeholder="المدينة، الشارع، رقم المبنى..." />

          <ClientFormActions isSubmitting={isSubmitting} setIsAddOpen={setIsAddOpen} />
        </form>
      </div>
    </div>
  )
}
