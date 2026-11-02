const PAGE_WINDOW_RADIUS = 1

function paginationItems(currentPage, totalPages) {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, index) => index + 1)

  const pages = new Set([1, totalPages])
  for (let page = currentPage - PAGE_WINDOW_RADIUS; page <= currentPage + PAGE_WINDOW_RADIUS; page += 1) {
    if (page > 1 && page < totalPages) pages.add(page)
  }
  if (currentPage <= 3) [2, 3, 4].forEach((page) => pages.add(page))
  if (currentPage >= totalPages - 2) {
    [totalPages - 3, totalPages - 2, totalPages - 1].forEach((page) => pages.add(page))
  }

  const sortedPages = [...pages].sort((first, second) => first - second)
  return sortedPages.flatMap((page, index) => {
    const previousPage = sortedPages[index - 1]
    return previousPage && page - previousPage > 1 ? ['ellipsis', page] : [page]
  })
}

export function SearchResultsPagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  return (
    <nav className="search-results-pagination" aria-label="صفحات نتائج البحث">
      <button type="button" onClick={() => onPageChange(1)} disabled={currentPage === 1} aria-label="الصفحة الأولى">
        الأولى
      </button>
      <button type="button" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} aria-label="الصفحة السابقة">
        السابق
      </button>
      <div className="search-results-pagination__pages">
        {paginationItems(currentPage, totalPages).map((item, index) => item === 'ellipsis' ? (
          <span className="search-results-pagination__ellipsis" aria-hidden="true" key={`ellipsis-${index}`}>…</span>
        ) : (
          <button
            type="button"
            key={item}
            onClick={() => onPageChange(item)}
            aria-current={item === currentPage ? 'page' : undefined}
            aria-label={`الصفحة ${item}`}
          >
            {item}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} aria-label="الصفحة التالية">
        التالي
      </button>
    </nav>
  )
}
