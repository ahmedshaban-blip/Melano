import { CollectionToolbar } from '../CollectionToolbar.jsx'
import { CollectionSidebar } from '../CollectionSidebar.jsx'
import { ProductListingProducts } from './ProductListingProducts.jsx'

export function ProductListingShell(props) {
  return (
    <>
      {props.showMobileFilters && (
        <div className="filter-drawer-backdrop" onClick={props.onCloseFilters} />
      )}
      <CollectionToolbar {...props} />
      <div className="collection-layout">
        <CollectionSidebar
          {...props}
          isOpen={props.showMobileFilters}
          onClose={props.onCloseFilters}
        />
        <div className="collection-products">
          <ProductListingProducts {...props} />
        </div>
      </div>
    </>
  )
}
