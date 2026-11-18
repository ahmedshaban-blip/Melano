export function AvailabilityModalNotesField({ modalData, setModalData }) {
  return (
    <div className="availability-modal-field">
      <label htmlFor="modal-notes">ملاحظات داخلية (اختيارية)</label>
      <textarea
        id="modal-notes"
        value={modalData.notes}
        onChange={(e) => setModalData({ ...modalData, notes: e.target.value })}
        placeholder="اكتبي أي ملاحظات إدارية هنا للرجوع إليها..."
      />
      <p className="availability-modal-helper-text">هذه الملاحظات للاستخدام الإداري الداخلي فقط، ولن تظهر للعميل.</p>
    </div>
  )
}
