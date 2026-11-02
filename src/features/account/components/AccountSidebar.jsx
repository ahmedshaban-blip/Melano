import { Link } from 'react-router-dom'
import { OptimizedImage } from '../../../shared/ui/OptimizedImage.jsx'

export function AccountSidebar({ activeSection, onSectionChange, onLogout, profile }) {
  return (
    <aside className="account-sidebar">
      <div className="account-sidebar__card">
        <div className="account-profile-header">
          <div className="account-avatar-wrapper">
            {profile.avatar && profile.avatar.startsWith('http') ? (
              <OptimizedImage src={profile.avatar} fallbackSrc="/favicon.png" alt="الملف الشخصي" width="56" height="56" widths={[56, 112]} sizes="56px" />
            ) : (
              <div style={{
                display: 'grid',
                placeItems: 'center',
                width: '100%',
                height: '100%',
                background: 'var(--color-primary-container)',
                color: 'var(--color-on-primary-container)',
                fontFamily: 'var(--font-heading)',
                fontSize: 'var(--font-size-headline-sm)',
                fontWeight: '800',
                borderRadius: 'var(--radius-full)'
              }}>
                {profile.avatar || 'M'}
              </div>
            )}
          </div>
          <div>
            <h2 className="account-profile-name">{profile.name}</h2>
            <p className="account-profile-tier">{profile.loyaltyTier || 'عضو Privé'}</p>
          </div>
        </div>
        <nav className="account-nav-list">
          <button
            onClick={() => onSectionChange('all')}
            className={`account-nav-item ${activeSection === 'all' ? 'account-nav-item--active' : ''}`}
          >
            <span className="material-symbols-outlined">account_circle</span>
            <span>حسابي</span>
          </button>
          <button
            onClick={() => onSectionChange('orders')}
            className={`account-nav-item ${activeSection === 'orders' ? 'account-nav-item--active' : ''}`}
          >
            <span className="material-symbols-outlined">receipt_long</span>
            <span>الطلبات</span>
          </button>
          <Link to="/wishlist" className="account-nav-item">
            <span className="material-symbols-outlined">favorite</span>
            <span>قائمة المفضلة</span>
          </Link>
          <button
            onClick={() => onSectionChange('addresses')}
            className={`account-nav-item ${activeSection === 'addresses' ? 'account-nav-item--active' : ''}`}
          >
            <span className="material-symbols-outlined">location_on</span>
            <span>العناوين</span>
          </button>
          <div className="account-nav-divider"></div>
          <button onClick={onLogout} className="account-nav-item account-nav-item--logout">
            <span className="material-symbols-outlined">logout</span>
            <span>تسجيل الخروج</span>
          </button>
        </nav>
      </div>
    </aside>
  )
}
