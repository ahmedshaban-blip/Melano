import { SearchInsightsVirtualTable } from './SearchInsightsVirtualTable.jsx'
import { SearchInsightsMetrics } from './SearchInsightsMetrics.jsx'
import { SearchInsightsFiltersBar } from './SearchInsightsFiltersBar.jsx'
import { SearchInsightsTableSkeleton } from './SearchInsightsTableSkeleton.jsx'

export function SearchInsightsTab({
  insights,
  isLoading,
  errorMessage,
  period,
  setPeriod,
  queryFilter,
  setQueryFilter,
  statusFilter,
  setStatusFilter,
  sortBy,
  setSortBy,
  filteredQueries,
}) {
  return (
    <>
      <SearchInsightsMetrics insights={insights} />

      <section className="table-controls-wrapper search-insights-table">
        <SearchInsightsFiltersBar
          queryFilter={queryFilter}
          setQueryFilter={setQueryFilter}
          period={period}
          setPeriod={setPeriod}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          sortBy={sortBy}
          setSortBy={setSortBy}
        />
        {isLoading ? <p className="search-insights-state">جاري تحميل بيانات البحث...</p> : null}
        {isLoading ? <SearchInsightsTableSkeleton /> : null}
        {errorMessage ? <p className="search-insights-state search-insights-state--error">{errorMessage}</p> : null}
        {!isLoading && !errorMessage ? (
          <SearchInsightsVirtualTable queries={filteredQueries} resetKey={`${queryFilter}|${statusFilter}|${sortBy}|${period}`} />
        ) : null}
      </section>
    </>
  )
}
