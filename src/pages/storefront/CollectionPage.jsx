import { StorefrontLayout } from '../../components/layout/StorefrontLayout.jsx'
import { ProductCard } from '../../components/product/ProductCard.jsx'
import { products } from '../../data/products.js'

const categoryFilters = ['العناية بالبشرة', 'المكياج', 'العطور', 'العناية بالشعر']
const brandFilters = ['ميلانو أتيليه', 'توسكاني جلو', 'فينيس فيلفيت']
const paginationPages = ['١', '٢', '٣']

function CollectionBreadcrumbs() {
  return (
    <nav className="collection-breadcrumbs" aria-label="مسار الصفحة">
      <a href="/">الرئيسية</a>
      <span aria-hidden="true">‹</span>
      <span>المنتجات</span>
    </nav>
  )
}

function CollectionToolbar() {
  const visibleProductCount = products.length * 2

  return (
    <div className="collection-toolbar">
      <CollectionBreadcrumbs />
      <div className="collection-toolbar__controls">
        <span>عرض {visibleProductCount} من 48 منتجاً</span>
        <select aria-label="ترتيب المنتجات" defaultValue="popular">
          <option value="popular">الأكثر شعبية</option>
          <option value="price-asc">السعر: من الأقل إلى الأعلى</option>
          <option value="price-desc">السعر: من الأعلى إلى الأقل</option>
          <option value="newest">أحدث المنتجات</option>
        </select>
      </div>
    </div>
  )
}

function FilterList({ filters, selectedFilter }) {
  return (
    <ul className="collection-filter-list">
      {filters.map((filterName) => (
        <li key={filterName}>
          <label className="collection-filter-option">
            <input type="checkbox" defaultChecked={filterName === selectedFilter} />
            <span>{filterName}</span>
          </label>
        </li>
      ))}
    </ul>
  )
}

function CollectionFilters() {
  return (
    <aside className="collection-sidebar" aria-label="فلاتر المنتجات">
      <section className="collection-filter-group">
        <h2>الفئة</h2>
        <FilterList filters={categoryFilters} selectedFilter="المكياج" />
      </section>
      <section className="collection-filter-group">
        <h2>العلامة التجارية</h2>
        <FilterList filters={brandFilters} />
      </section>
      <section className="collection-filter-group">
        <h2>نطاق السعر</h2>
        <input className="collection-price-range" type="range" min="0" max="1000" step="10" aria-label="نطاق السعر" />
        <div className="collection-price-labels">
          <span>$0</span>
          <span>$1000+</span>
        </div>
      </section>
      <button className="collection-clear-filters" type="button">
        مسح جميع الفلاتر
      </button>
    </aside>
  )
}

function CollectionPagination() {
  const activePage = '١'

  return (
    <nav className="collection-pagination" aria-label="صفحات المنتجات">
      <button type="button" aria-label="الصفحة السابقة">
        ‹
      </button>
      <div className="collection-pagination__pages">
        {paginationPages.map((pageNumber) => (
          <button className={pageNumber === activePage ? 'collection-pagination__active' : undefined} key={pageNumber} type="button">
            {pageNumber}
          </button>
        ))}
        <span>...</span>
        <button type="button">٨</button>
      </div>
      <button type="button" aria-label="الصفحة التالية">
        ›
      </button>
    </nav>
  )
}

export default function CollectionPage() {
  return (
    <StorefrontLayout>
      <section className="collection-page app-container">
        <CollectionToolbar />
        <div className="collection-layout">
          <CollectionFilters />
          <div className="collection-products">
            <div className="collection-grid">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <CollectionPagination />
          </div>
        </div>
      </section>
    </StorefrontLayout>
  )
}
