export function AvailabilityModalFooter({ onClose }) {
  return (
    <footer className="availability-modal-footer">
      <button className="availability-modal-btn availability-modal-btn--cancel" type="button" onClick={onClose}>
        إلغاء
      </button>
      <button className="availability-modal-btn availability-modal-btn--submit" type="submit">
        تحديث الحالة
      </button>
    </footer>
  )
}
