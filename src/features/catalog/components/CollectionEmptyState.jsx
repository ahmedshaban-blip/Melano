export function CollectionEmptyState({ hasCatalogProducts, onClearFilters }) {
  if (!hasCatalogProducts) {
    return (
      <div style={{
        display: 'grid',
        placeItems: 'center',
        textAlign: 'center',
        padding: 'var(--space-12) var(--space-6)',
        background: 'linear-gradient(135deg, var(--color-surface-container-low) 0%, var(--color-surface-container) 100%)',
        border: '1px solid var(--accent-soft-border)',
        borderRadius: 'var(--radius-lg)',
        gap: 'var(--space-4)',
        marginBlock: 'var(--space-6)',
        width: '100%',
      }}>
        <div style={{
          width: '5rem',
          height: '5rem',
          borderRadius: '50%',
          background: 'var(--accent-soft-gradient)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1px solid var(--accent-soft-border)',
        }}>
          <span className="material-symbols-outlined" style={{ fontSize: '2.25rem', color: 'var(--color-primary)' }}>
            storefront
          </span>
        </div>
        <h3 style={{
          fontFamily: 'var(--font-heading)',
          fontSize: 'var(--font-size-headline-sm)',
          color: 'var(--color-primary)',
          margin: 0,
        }}>
          قريباً في ميلانو
        </h3>
        <p style={{
          maxWidth: '26rem',
          fontSize: 'var(--font-size-body-md)',
          color: 'var(--color-on-surface-variant)',
          lineHeight: 1.7,
          margin: 0,
        }}>
          نعمل على تجهيز تشكيلة حصرية من أفضل مستحضرات التجميل والعناية.
          تابعينا قريباً لاكتشاف ما يليق بذوقك الرفيع.
        </p>
        <a
          href="/"
          className="button button--primary"
          style={{ marginTop: 'var(--space-2)', textDecoration: 'none' }}
        >
          العودة للرئيسية
        </a>
      </div>
    )
  }

  return (
    <div style={{
      display: 'grid',
      placeItems: 'center',
      textAlign: 'center',
      padding: 'var(--space-10) var(--space-6)',
      background: 'var(--color-surface-container-low)',
      border: '1px dashed var(--accent-soft-border)',
      borderRadius: 'var(--radius-lg)',
      gap: 'var(--space-3)',
      marginBlock: 'var(--space-6)',
      width: '100%',
    }}>
      <div style={{
        width: '4.5rem',
        height: '4.5rem',
        borderRadius: '50%',
        background: 'var(--accent-soft-gradient)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '1px dashed var(--accent-soft-border)',
      }}>
        <span className="material-symbols-outlined" style={{ fontSize: '2rem', color: 'var(--color-primary)' }}>
          filter_alt_off
        </span>
      </div>
      <h3 style={{
        fontFamily: 'var(--font-heading)',
        fontSize: 'var(--font-size-headline-sm)',
        color: 'var(--color-primary)',
        margin: 0,
      }}>
        لا توجد نتائج مطابقة
      </h3>
      <p style={{
        maxWidth: '24rem',
        fontSize: 'var(--font-size-body-md)',
        color: 'var(--color-on-surface-variant)',
        lineHeight: 1.7,
        margin: 0,
      }}>
        لا يوجد ما يطابق الفلاتر المحددة. جربي تعديل نطاق السعر أو إزالة بعض الفئات لرؤية المزيد من المنتجات.
      </p>
      <button
        type="button"
        className="button button--outline"
        onClick={onClearFilters}
        style={{ marginTop: 'var(--space-1)' }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: '1.1rem', verticalAlign: 'middle', marginLeft: '0.35rem' }}>
          restart_alt
        </span>
        مسح جميع الفلاتر
      </button>
    </div>
  )
}
