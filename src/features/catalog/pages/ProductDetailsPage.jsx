import '../../../styles/product-details.css'
import { useParams } from 'react-router-dom'
import { useProductDetailsPage } from './product-details/useProductDetailsPage.js'
import { ProductDetailsLoading, ProductDetailsError } from './product-details/ProductDetailsStatusViews.jsx'
import { ProductDetailsView } from './product-details/ProductDetailsView.jsx'

export default function ProductDetailsPage({ commerce = {} }) {
  const { productId } = useParams()
  const { product, loading, error, viewProps } = useProductDetailsPage(productId, commerce)

  if (loading) {
    return <ProductDetailsLoading />
  }

  if (error || !product) {
    return <ProductDetailsError error={error} />
  }

  return <ProductDetailsView {...viewProps} />
}
