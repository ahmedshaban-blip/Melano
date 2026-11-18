export function FreeShippingNote({ subtotal, freeShippingThreshold }) {
  return (
    <div className="shopping-cart-shipping-note">
      <p>
        <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-primary)' }}>local_shipping</span>
        توصيل مجاني
      </p>
      <div className="free-shipping-progress-container" aria-hidden="true">
        <div
          className="free-shipping-progress-bar"
          style={{ '--shipping-progress': Math.min(subtotal / freeShippingThreshold, 1) }}
        />
      </div>
      {subtotal >= freeShippingThreshold ? (
        <span style={{ color: 'var(--color-success, #1e7e34)', fontWeight: 'bold' }}>لقد حصلت على شحن مجاني لطلبك! 🎉</span>
      ) : (
        <span>استمتع بشحن مجاني على جميع الطلبات التي تزيد عن {freeShippingThreshold} جنيه. بقي لك {freeShippingThreshold - subtotal} جنيه للحصول على شحن مجاني.</span>
      )}
    </div>
  )
}
