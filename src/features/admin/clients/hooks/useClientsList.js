import { useState, useEffect, useCallback } from 'react'
import { customerRows, customerFromRow } from '../../../account/index.js'

/**
 * Client list state + pagination + search filtering. Kept separate so
 * `useClientsData` stays a thin composition.
 */
export function useClientsList({ pageSize: initialPageSize = 10 } = {}) {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(initialPageSize)
  const [totalCount, setTotalCount] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const fetchClients = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await customerRows({ page, pageSize })
      const rows = Array.isArray(result) ? result : (result.rows || [])
      const mapped = rows.map((row, idx) => customerFromRow(row, page * pageSize + idx))
      // Incremental loading: append each server page to the already-loaded rows
      // so the table grows as the user scrolls. Page 0 (or any refetch after a
      // reset) replaces the list to avoid duplicating rows.
      setClients((prev) => (page === 0 ? mapped : [...prev, ...mapped]))
      setTotalCount(Array.isArray(result) ? mapped.length : (result.totalCount ?? mapped.length))
      setHasMore(Array.isArray(result) ? false : Boolean(result.hasMore))
    } catch (err) {
      console.error('Error fetching clients:', err)
      setError('حدث خطأ أثناء تحميل بيانات العملاء.')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize])

  useEffect(() => {
    // جلب أولي من نظام خارجي (Supabase) عند التركيب — external sync, not render-derived state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchClients()
  }, [fetchClients])

  const totalClients = totalCount || clients.length
  const activeClients = clients.filter(c => c.status === 'نشط').length
  const newClients = clients.filter(c => c.isNew).length
  const vipClients = clients.filter(c => c.orders >= 5).length

  const filteredClients = clients.filter((client) => {
    const term = searchTerm.toLowerCase()
    return (
      client.name.toLowerCase().includes(term) ||
      client.email.toLowerCase().includes(term) ||
      client.phone.includes(term)
    )
  })

  return {
    clients, setClients, loading, error, page, setPage, pageSize, setPageSize,
    totalCount, hasMore, searchTerm, setSearchTerm,
    totalClients, activeClients, newClients, vipClients, filteredClients,
  }
}
