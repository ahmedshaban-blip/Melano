export function PaymentHero() {
  return (
    <header className="payment-hero">
      <h1>إتمام الدفع</h1>
      <p>أكمل عملية الشراء باستخدام طرق الدفع الآمنة لدينا.</p>
      <ol className="payment-steps" aria-label="خطوات إتمام الطلب">
        <li className="payment-step payment-step--done">
          <span className="payment-step__mark material-symbols-outlined" aria-hidden="true">check</span>
          <span className="payment-step__label">السلة</span>
        </li>
        <li className="payment-step payment-step--current" aria-current="step">
          <span className="payment-step__mark">2</span>
          <span className="payment-step__label">العنوان والدفع</span>
        </li>
        <li className="payment-step">
          <span className="payment-step__mark">3</span>
          <span className="payment-step__label">التأكيد</span>
        </li>
      </ol>
    </header>
  )
}
