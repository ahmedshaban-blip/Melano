import { OffersEmptyCatalogState } from './OffersEmptyCatalogState.jsx'
import { OffersNoResultsState } from './OffersNoResultsState.jsx'

export function OffersEmptyState({ hasCatalogProducts, onClearFilters }) {
  if (!hasCatalogProducts) {
    return <OffersEmptyCatalogState />
  }

  return <OffersNoResultsState onClearFilters={onClearFilters} />
}
