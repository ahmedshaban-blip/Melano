import { useSearchResultsController } from '../hooks/useSearchResultsController.js'
import { SearchResultsView } from '../components/search-results/SearchResultsView.jsx'

export default function SearchResultsPage() {
  const controller = useSearchResultsController()
  return <SearchResultsView controller={controller} />
}
