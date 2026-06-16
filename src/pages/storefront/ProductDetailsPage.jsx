import { useParams } from 'react-router-dom'
import { Breadcrumbs } from '../../components/common/Breadcrumbs.jsx'
import { PrimaryButton } from '../../components/common/Button.jsx'
import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { formatCurrency, products } from '../../data/products.js'

function selectedProduct(productId) {
  return products.find((product) => product.id === productId) ?? products[0]
}

export default function ProductDetailsPage() {
  const { productId } = useParams()
  const product = selectedProduct(productId)

  return (
    <StorefrontLayout>
      <section className="app-container page-section product-detail">
        <Breadcrumbs links={[{ href: '/', label: 'الرئيسية' }, { href: '/collection', label: 'المجموعة' }]} />
        <div className="product-detail__media surface-card">
          <img src={product.imageUrl} alt={product.imageAlt} />
        </div>
        <article>
          <span className="eyebrow-label">{product.brand}</span>
          <h1>{product.title}</h1>
          <p>{formatCurrency(product.price)}</p>
          <PrimaryButton>أضيفي إلى السلة</PrimaryButton>
        </article>
      </section>
    </StorefrontLayout>
  )
}
