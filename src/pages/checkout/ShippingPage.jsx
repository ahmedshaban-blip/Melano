import { PrimaryButton } from '../../components/common/Button.jsx'
import { SelectField, TextField } from '../../components/common/FormFields.jsx'
import { SectionHeader } from '../../components/common/SectionHeader.jsx'
import { CheckoutLayout } from '../../components/layout/CheckoutLayout.jsx'
import { useSeo } from '../../hooks/useSeo.js'

export default function ShippingPage() {
  useSeo({
    title: 'تفاصيل الشحن',
    noindex: true,
  })
  return (
    <CheckoutLayout step="بيانات الشحن">
      <SectionHeader eyebrow="Checkout" title="عنوان التوصيل" description="نموذج تأسيسي لمرحلة الشحن القادمة." />
      <form className="form-grid">
        <TextField label="الاسم الكامل" name="fullName" placeholder="ليلى منصور" />
        <TextField label="العنوان" name="address" placeholder="الشارع والمنطقة" />
        <SelectField label="المدينة" name="city" options={['القاهرة', 'الإسكندرية', 'الجيزة']} />
        <PrimaryButton type="submit">متابعة للدفع</PrimaryButton>
      </form>
    </CheckoutLayout>
  )
}
