import { Link } from 'react-router-dom'
import { CheckoutLayout } from '../components/CheckoutLayout.jsx'
import { useSeo } from '../../../shared/hooks/useSeo.js'

export default function ShippingPage() {
  useSeo({
    title: 'تفاصيل الشحن',
    noindex: true,
  })
  return (
    <CheckoutLayout step="بيانات الشحن">
      <section className="payment-hero">
        <h1>عنوان التوصيل</h1>
        <p>نحتاج اسم المستلم، رقم الواتساب، والعنوان بالتفصيل لنوصّل طلبك. تملأ هذه البيانات مرة واحدة وتُحفظ لحسابك.</p>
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
      </section>

      <div className="checkout-shipping-cta">
        <p>أدخل العنوان واختر طريقة الدفع في خطوة واحدة، ثم أكّد طلبك.</p>
        <Link className="button button--primary" to="/checkout/payment">
          متابعة إلى العنوان والدفع
        </Link>
      </div>
    </CheckoutLayout>
  )
}
