// Client-side pagination over the dashboard activity list (same page/pageSize + hasMore shape
// as searchProductsByTitle).
export function paginateActivities(allActivities, page, pageSize) {
  const from = page * pageSize

  return {
    activities: allActivities.slice(from, from + pageSize),
    activitiesHasMore: allActivities.length > from + pageSize,
    activitiesTotalCount: allActivities.length,
  }
}