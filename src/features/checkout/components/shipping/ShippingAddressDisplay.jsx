export default function ShippingAddressDisplay({ addressForm, onToggleEdit }) {
  return (
    <div className="payment-address-display">
      <dl>
        <div>
          <dt>الاسم الكامل</dt>
          <dd>{addressForm.name}</dd>
        </div>
        <div>
          <dt>رقم الهاتف</dt>
          <dd>{addressForm.phone}</dd>
        </div>
        <div className="payment-address__wide">
          <dt>العنوان بالتفصيل</dt>
          <dd>{addressForm.address}</dd>
        </div>
      </dl>
      <button
        type="button"
        className="payment-address-edit-toggle"
        onClick={onToggleEdit}
      >
        تعديل العنوان
      </button>
    </div>
  )
}