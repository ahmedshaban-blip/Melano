export function AdminAudioUnlockBanner({ onUnlockAudio }) {
  return (
    <div
      onClick={onUnlockAudio}
      style={{
        background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.12), rgba(212, 175, 55, 0.05))',
        border: '2px dashed var(--color-primary)',
        borderRadius: 'var(--radius-xl)',
        padding: '16px 24px',
        marginBottom: '24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        cursor: 'pointer',
        direction: 'rtl',
        boxShadow: '0 8px 32px rgba(115, 92, 0, 0.06)',
        transition: 'all 0.3s ease',
        gap: '16px',
        flexWrap: 'wrap'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: '280px' }}>
        <div style={{
          width: '46px',
          height: '46px',
          borderRadius: '50%',
          backgroundColor: 'rgba(212, 175, 55, 0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--color-primary)',
          flexShrink: 0
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: '24px', animation: 'pulseAnim 2s infinite ease-in-out' }}>
            volume_off
          </span>
        </div>
        <div>
          <h4 style={{ margin: 0, fontSize: '15px', color: 'var(--color-on-surface)', fontWeight: 'bold', fontFamily: 'var(--font-heading)' }}>
            صوت التنبيهات معطل تلقائياً بواسطة المتصفح 🔊
          </h4>
          <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--color-on-surface-variant)', lineHeight: '1.5' }}>
            تمنع المتصفحات تشغيل الصوت تلقائياً لحين تفاعل المستخدم. انقر في أي مكان داخل هذا المربع لتنشيط واختبار الصوت فوراً للاستماع للتنبيهات الفورية والطلبات الجديدة.
          </p>
        </div>
      </div>
      <button style={{
        backgroundColor: 'var(--color-primary)',
        color: 'var(--color-on-primary)',
        border: 'none',
        borderRadius: '999px',
        padding: '10px 24px',
        fontSize: '13px',
        fontWeight: 'bold',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        boxShadow: '0 4px 12px rgba(115, 92, 0, 0.15)',
        flexShrink: 0
      }}>
        <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>volume_up</span>
        تفعيل وتجربة الصوت
      </button>
    </div>
  )
}
