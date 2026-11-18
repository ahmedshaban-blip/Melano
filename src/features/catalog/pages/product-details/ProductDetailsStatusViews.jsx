import { Link } from 'react-router-dom'
import { MelanoLoader } from '../../../../shared/ui/MelanoLoader.jsx'

export function ProductDetailsLoading() {
  return (
    <>
      <MelanoLoader message="جاري تحميل تفاصيل المنتج..." minHeight="60vh" />
    </>
  )
}

export function ProductDetailsError({ error }) {
  return (
    <>
      <div className="product-details-error">
        <h2>عذراً، لم نتمكن من العثور على المنتج</h2>
        <p>{error || 'قد يكون المنتج غير متوفر حالياً أو تم حذفه.'}</p>
        <Link to="/collection">العودة إلى المجموعة</Link>
      </div>
    </>
  )
}
