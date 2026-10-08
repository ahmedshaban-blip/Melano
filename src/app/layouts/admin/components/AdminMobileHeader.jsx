export function AdminMobileHeader({ onOpenSidebar }) {
  return (
    <header className="admin-mobile-header">
      <button
        className="admin-mobile-toggle"
        onClick={onOpenSidebar}
        aria-label="فتح القائمة"
      >
        <span className="material-symbols-outlined">menu</span>
      </button>
      <span className="mobile-header-brand">ميلانو - لوحة التحكم</span>
    </header>
  )
}
