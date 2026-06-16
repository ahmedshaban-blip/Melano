import { PrimaryButton } from '../../components/common/Button.jsx'
import { RadioCard, TextField } from '../../components/common/FormFields.jsx'
import { SectionHeader } from '../../components/common/SectionHeader.jsx'
import { CheckoutLayout } from '../../components/layout/CheckoutLayout.jsx'

export default function PaymentPage() {
  return (
    <CheckoutLayout step="الدفع">
      <SectionHeader eyebrow="Checkout" title="طريقة الدفع" description="اختيار طريقة الدفع وتأكيد الطلب." />
      <form className="form-grid">
        <RadioCard label="بطاقة بنكية" name="paymentMethod" value="card" />
        <RadioCard label="الدفع عند الاستلام" name="paymentMethod" value="cash" />
        <TextField label="رقم البطاقة" name="cardNumber" placeholder="0000 0000 0000 0000" />
        <PrimaryButton type="submit">تأكيد الطلب</PrimaryButton>
      </form>
    </CheckoutLayout>
  )
}
