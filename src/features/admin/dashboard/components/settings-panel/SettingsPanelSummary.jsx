export function SettingsPanelSummary() {
  return (
    <summary className="admin-settings-panel__summary">
      <span className="material-symbols-outlined">tune</span>
      <span className="admin-settings-panel__summary-copy">
        <strong>إعدادات المتجر</strong>
        <small>الشحن، رسوم الدفع عند الاستلام، خدمة العملاء، وبيانات الدفع، وتنبيهات المخزون</small>
      </span>
      <span className="material-symbols-outlined admin-settings-panel__chevron">expand_more</span>
    </summary>
  )
}
