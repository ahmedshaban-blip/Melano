import { CollectionEmptyCatalogState } from './collection-empty/CollectionEmptyCatalogState.jsx'
import { CollectionNoResultsState } from './collection-empty/CollectionNoResultsState.jsx'

export function CollectionEmptyState({ hasCatalogProducts, onClearFilters }) {
  if (!hasCatalogProducts) {
    return <CollectionEmptyCatalogState />
  }

  return <CollectionNoResultsState onClearFilters={onClearFilters} />
}
