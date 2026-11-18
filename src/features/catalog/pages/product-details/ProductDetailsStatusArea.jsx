import { Toast, STOCK_EXCEEDED_MESSAGE } from '../../../../shared/ui/Toast.jsx'
import { ProductBreadcrumbs } from '../../components/product-details/ProductBreadcrumbs.jsx'
import { ProductStatusMessage } from '../../components/product-details/ProductStatusMessage.jsx'

export function ProductDetailsStatusArea({ productTitle, displayedStatusMessage, stockNoticeKey }) {
  return (
    <>
      {/* Breadcrumbs */}
      <ProductBreadcrumbs productTitle={productTitle} />

      {/* Status Message Alert */}
      <ProductStatusMessage
        message={displayedStatusMessage === STOCK_EXCEEDED_MESSAGE ? '' : displayedStatusMessage}
      />

      {/* Stock ceiling notice — the same transient toast the cart raises, so a
          limit is reported identically wherever the shopper meets it. The
          error styling is reserved for the stock message; `displayedStatusMessage`
          also carries the add-to-cart confirmation, which is not an error and
          stays as the inline callout above. */}
      <Toast
        type="error"
        message={displayedStatusMessage === STOCK_EXCEEDED_MESSAGE ? displayedStatusMessage : ''}
        showKey={stockNoticeKey}
      />
    </>
  )
}
