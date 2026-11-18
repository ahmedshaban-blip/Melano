export function LiveAudioStatusRow({ audioNotice, isAudioBlocked, onUnlockAudio, notifications }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', fontSize: '11px', color: 'var(--color-on-surface-variant)' }}>
      <span
        onClick={onUnlockAudio}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          cursor: 'pointer',
          padding: '4px 8px',
          borderRadius: '6px',
          backgroundColor: isAudioBlocked ? 'rgba(210, 121, 175, 0.12)' : 'transparent',
          color: isAudioBlocked ? 'var(--color-primary)' : 'inherit',
          fontWeight: isAudioBlocked ? '600' : 'normal',
          transition: 'all 0.2s ease',
          border: isAudioBlocked ? '1px dashed rgba(210, 121, 175, 0.3)' : '1px solid transparent'
        }}
        title={isAudioBlocked ? "اضغط هنا لتفعيل واختبار صوت التنبيهات" : "صوت التنبيه مفعّل ونشط"}
      >
        <span className="material-symbols-outlined" style={{ fontSize: '14px', animation: isAudioBlocked ? 'pulseAnim 2s infinite' : 'none' }}>
          {isAudioBlocked ? 'volume_off' : 'volume_up'}
        </span>
        <span>{audioNotice}</span>
      </span>
      {notifications.length > 0 && (
        <span style={{ fontSize: '10px', color: 'var(--color-primary)', fontWeight: '600' }}>
          آخر تحديث: {notifications[0].absoluteTime || 'الآن'}
        </span>
      )}
    </div>
  )
}
