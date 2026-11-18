import AddressModalField from './AddressModalField.jsx'

export function AddressModalFields({ addressModalForm, setAddressModalForm }) {
  return (
    <>
      <AddressModalField
        id="addr-title"
        label="اسم العنوان (مثلاً: المنزل، العمل)"
        value={addressModalForm.title}
        onChange={(e) => setAddressModalForm({ ...addressModalForm, title: e.target.value })}
        placeholder="مثال: المنزل"
      />

      <AddressModalField
        id="addr-recipient"
        label="اسم المستلم *"
        value={addressModalForm.recipient}
        onChange={(e) => setAddressModalForm({ ...addressModalForm, recipient: e.target.value })}
        required
        placeholder="الاسم الكامل للمستلم"
      />

      <AddressModalField
        id="addr-phone"
        label="رقم الهاتف (الواتساب) *"
        value={addressModalForm.phone}
        onChange={(e) => setAddressModalForm({ ...addressModalForm, phone: e.target.value })}
        required
        placeholder="مثال: 01012345678"
        extraInputStyle={{ textAlign: 'right' }}
        extraInputProps={{
          type: 'tel',
          pattern: '^01[0125][0-9]{8}$',
          title: 'يرجى إدخال رقم هاتف محمول مصري صحيح مكون من 11 رقماً ويبدأ بـ 010 أو 011 أو 012 أو 015',
          dir: 'ltr'
        }}
      />

      <AddressModalField
        id="addr-street"
        label="العنوان بالتفصيل *"
        value={addressModalForm.street}
        onChange={(e) => setAddressModalForm({ ...addressModalForm, street: e.target.value })}
        required
        placeholder="اسم الشارع، رقم المبنى، رقم الشقة"
      />

      <AddressModalField
        id="addr-city"
        label="المحافظة / المدينة *"
        value={addressModalForm.city}
        onChange={(e) => setAddressModalForm({ ...addressModalForm, city: e.target.value })}
        required
        placeholder="مثال: القاهرة"
      />
    </>
  )
}
