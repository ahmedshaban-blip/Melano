export function AddProductPageBanners({ isLoadingProduct, errorMessage }) {
  return (
    <>
      {isLoadingProduct ? (
        <div className="luxury-dashboard-card" style={{ marginBottom: '24px', padding: '16px' }}>
          جاري تحميل بيانات المنتج من قاعدة البيانات...
        </div>
      ) : null}

      {errorMessage ? (
        <div role="alert" className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
          {errorMessage}
        </div>
      ) : null}
    </>
  )
}
