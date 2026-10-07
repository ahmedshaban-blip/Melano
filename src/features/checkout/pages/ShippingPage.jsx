import { PrimaryButton } from '../../../shared/ui/Button.jsx'
import { SelectField, TextField } from '../../../shared/ui/FormFields.jsx'
import { SectionHeader } from '../../../shared/ui/SectionHeader.jsx'
import { CheckoutLayout } from '../components/CheckoutLayout.jsx'
import { useSeo } from '../../../shared/hooks/useSeo.js'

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
