import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { fetchSearchInsights } from '../../services/searchAnalyticsService.js'
import { normalizeArabic } from '../../services/productService.js'
import { supabase } from '../../lib/supabaseClient.js'
import { fetchAvailabilityRequests, subscribeToAvailabilityRequests, updateAvailabilityRequest } from '../../services/productAvailabilityService.js'

function formatSearchDate(date) {
    return new Intl.DateTimeFormat('ar-EG', {
        day: 'numeric',
        month: 'short',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(date))
}

export default function SearchInsightsPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const [insights, setInsights] = useState({
        metrics: { searches: 0, zeroResults: 0, resultClicks: 0, cartAdditions: 0 },
        queries: [],
    })
    const [isLoading, setIsLoading] = useState(true)
    const [errorMessage, setErrorMessage] = useState('')
    const [period, setPeriod] = useState('30-days')
    const [queryFilter, setQueryFilter] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const [sortBy, setSortBy] = useState('zero-results')
    const [activeTab, setActiveTab] = useState(() => searchParams.get('tab') === 'requests' ? 'requests' : 'insights')
    const [requests, setRequests] = useState([])
    const [requestStatus, setRequestStatus] = useState('new')
    const [requestError, setRequestError] = useState('')
    const [products, setProducts] = useState([])
    const [linkedProductIds, setLinkedProductIds] = useState({})
    const [modalData, setModalData] = useState(null)
    const [modalProductSearch, setModalProductSearch] = useState('')
    const [tableProductSearches, setTableProductSearches] = useState({})
    const [copiedRequestId, setCopiedRequestId] = useState(null)
    const [toastMessage, setToastMessage] = useState('')

    const handleCopyPhone = (requestId, phone) => {
        navigator.clipboard?.writeText(phone)
        setCopiedRequestId(requestId)
        setToastMessage('تم نسخ رقم الهاتف بنجاح!')
        setTimeout(() => {
            setCopiedRequestId(null)
        }, 2000)
        setTimeout(() => {
            setToastMessage('')
        }, 3000)
    }

    const loadRequests = useCallback(async () => {
        try {
            setRequestError('')
            setRequests(await fetchAvailabilityRequests(requestStatus))
        } catch (error) {
            setRequestError(error.message || 'تعذر تحميل طلبات الإبلاغ.')
        }
    }, [requestStatus])

    useEffect(() => {
        let isMounted = true

        fetchSearchInsights(period)
            .then((result) => {
                if (isMounted) setInsights(result)
            })
            .catch((error) => {
                if (isMounted) setErrorMessage(error.message || 'تعذر تحميل بيانات البحث.')
            })
            .finally(() => {
                if (isMounted) setIsLoading(false)
            })

        return () => { isMounted = false }
    }, [period])

    useEffect(() => {
        if (activeTab !== 'requests') return undefined
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadRequests()
        const channel = subscribeToAvailabilityRequests(loadRequests)
        return () => { supabase.removeChannel(channel) }
    }, [activeTab, loadRequests])

    useEffect(() => {
        if (activeTab !== 'requests' || products.length > 0) return
        supabase.from('products').select('id, title').eq('status', 'نشط').order('title')
            .then(({ data, error }) => { if (!error) setProducts(data || []) })
    }, [activeTab, products.length])

    const openUpdateModal = (request, nextStatus) => {
        setModalProductSearch('')
        setModalData({
            request,
            nextStatus,
            notes: request.internal_notes || '',
            linkedProductId: linkedProductIds[request.id] || request.linked_product_id || '',
            closeReason: request.close_reason || 'customer_cancelled'
        })
    }

    const handleModalSubmit = async (e) => {
        e.preventDefault()
        const { request, nextStatus, notes, linkedProductId, closeReason } = modalData

        if (nextStatus === 'available' && !linkedProductId) {
            setRequestError('الرجاء اختيار المنتج المتوفر لربطه بالطلب.')
            setModalData(null)
            setModalProductSearch('')
            return
        }

        try {
            setRequestError('')
            await updateAvailabilityRequest({
                id: request.id,
                status: nextStatus,
                linkedProductId: linkedProductId || null,
                closeReason: nextStatus === 'closed' ? closeReason : null,
                notes: notes || ''
            })
            setModalData(null)
            setModalProductSearch('')
            await loadRequests()
        } catch (error) {
            setRequestError(error.message || 'تعذر تحديث الطلب.')
        }
    }

    const selectTab = (tab) => {
        setActiveTab(tab)
        if (tab === 'requests') {
            setSearchParams({ tab: 'requests' })
        } else {
            setSearchParams({})
        }
    }

    const filteredQueries = useMemo(() => {
        const normalizedFilter = normalizeArabic(queryFilter)
        return insights.queries
            .filter((insight) => (
                !normalizedFilter || insight.normalizedQuery.includes(normalizedFilter)
            ))
            .filter((insight) => {
                if (statusFilter === 'zero-results') return insight.zeroResultsCount > 0
                if (statusFilter === 'engaged') return insight.resultClicks > 0 || insight.cartAdditions > 0
                return true
            })
            .sort((first, second) => {
                if (sortBy === 'most-searched') {
                    return second.searchCount - first.searchCount || new Date(second.lastSearchedAt) - new Date(first.lastSearchedAt)
                }
                if (sortBy === 'newest') {
                    return new Date(second.lastSearchedAt) - new Date(first.lastSearchedAt)
                }
                return second.zeroResultsCount - first.zeroResultsCount
                    || second.searchCount - first.searchCount
                    || new Date(second.lastSearchedAt) - new Date(first.lastSearchedAt)
            })
    }, [insights.queries, queryFilter, sortBy, statusFilter])

    return (
        <AdminLayout title="بحث العملاء">
            <header className="dashboard-header">
                <div>
                    <h2>بحث العملاء</h2>
                    <p>راجعي الاستعلامات التي يستخدمها العملاء، وركزي على المنتجات أو الكلمات التي لا تعطي نتائج.</p>
                </div>
            </header>

            <div className="search-insights-tabs" role="tablist" aria-label="أقسام بحث العملاء">
                <button type="button" className={activeTab === 'insights' ? 'active' : ''} onClick={() => selectTab('insights')}>تحليلات البحث</button>
                <button type="button" className={activeTab === 'requests' ? 'active' : ''} onClick={() => selectTab('requests')}>طلبات الإبلاغ عند التوفر</button>
            </div>

            {activeTab === 'insights' ? <>
                <section className="search-insights-metrics" aria-label="ملخص البحث">
                    <article>
                        <div className="search-insights-metric-header">
                            <span>عمليات البحث</span>
                            <span className="material-symbols-outlined" style={{ color: 'var(--color-primary)', fontSize: '1.25rem' }} aria-hidden="true">search</span>
                        </div>
                        <strong>{insights.metrics.searches}</strong>
                    </article>
                    <article>
                        <div className="search-insights-metric-header">
                            <span>بلا نتائج</span>
                            <span className="material-symbols-outlined" style={{ color: 'var(--color-error)', fontSize: '1.25rem' }} aria-hidden="true">warning</span>
                        </div>
                        <strong>{insights.metrics.zeroResults}</strong>
                    </article>
                    <article>
                        <div className="search-insights-metric-header">
                            <span>نقرات النتائج</span>
                            <span className="material-symbols-outlined" style={{ color: 'var(--color-secondary)', fontSize: '1.25rem' }} aria-hidden="true">ads_click</span>
                        </div>
                        <strong>{insights.metrics.resultClicks}</strong>
                    </article>
                    <article>
                        <div className="search-insights-metric-header">
                            <span>إضافة للسلة</span>
                            <span className="material-symbols-outlined" style={{ color: 'var(--admin-color-tertiary)', fontSize: '1.25rem' }} aria-hidden="true">shopping_bag</span>
                        </div>
                        <strong>{insights.metrics.cartAdditions}</strong>
                    </article>
                </section>

                <section className="table-controls-wrapper search-insights-table">
                    <div className="controls-bar">
                        <div>
                            <h3>الاستعلامات المسجلة</h3>
                            <p>مرتبة أولاً حسب عمليات البحث بلا نتائج، ثم حسب الأكثر استخداماً.</p>
                        </div>
                        <div className="search-insights-filters">
                            <label className="search-insights-filter search-insights-filter--query">
                                <span className="material-symbols-outlined" aria-hidden="true">search</span>
                                <input value={queryFilter} onChange={(event) => setQueryFilter(event.target.value)} placeholder="ابحثي في الاستعلامات" type="search" />
                            </label>
                            <label className="search-insights-filter">
                                <span>الفترة</span>
                                <select value={period} onChange={(event) => setPeriod(event.target.value)}>
                                    <option value="today">اليوم</option>
                                    <option value="7-days">آخر 7 أيام</option>
                                    <option value="30-days">آخر 30 يوماً</option>
                                    <option value="all">جميع الأوقات</option>
                                </select>
                            </label>
                            <label className="search-insights-filter">
                                <span>الحالة</span>
                                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                                    <option value="all">الكل</option>
                                    <option value="zero-results">بلا نتائج</option>
                                    <option value="engaged">بها تفاعل</option>
                                </select>
                            </label>
                            <label className="search-insights-filter">
                                <span>الترتيب</span>
                                <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
                                    <option value="zero-results">الأولوية: بلا نتائج</option>
                                    <option value="most-searched">الأكثر بحثاً</option>
                                    <option value="newest">الأحدث</option>
                                </select>
                            </label>
                        </div>
                    </div>
                    {isLoading ? <p className="search-insights-state">جاري تحميل بيانات البحث...</p> : null}
                    {errorMessage ? <p className="search-insights-state search-insights-state--error">{errorMessage}</p> : null}
                    {!isLoading && !errorMessage ? (
                        <div className="table-responsive">
                            <table className="admin-data-table">
                                <thead><tr><th>الاستعلام</th><th>مرات البحث</th><th>بلا نتائج</th><th>نقرات</th><th>إضافة للسلة</th><th>آخر بحث</th></tr></thead>
                                <tbody>
                                    {filteredQueries.map((insight) => (
                                        <tr key={insight.query}>
                                            <td><strong className="search-insights-query">{insight.query}</strong></td>
                                            <td>{insight.searchCount}</td>
                                            <td>
                                                {insight.zeroResultsCount > 0 ? (
                                                    <span className="search-insights-zero">
                                                        <span className="material-symbols-outlined" style={{ fontSize: '0.85rem' }} aria-hidden="true">error</span>
                                                        {insight.zeroResultsCount}
                                                    </span>
                                                ) : (
                                                    <span>0</span>
                                                )}
                                            </td>
                                            <td>{insight.resultClicks}</td>
                                            <td>{insight.cartAdditions}</td>
                                            <td>{formatSearchDate(insight.lastSearchedAt)}</td>
                                        </tr>
                                    ))}
                                    {filteredQueries.length === 0 ? <tr><td colSpan="6" className="search-insights-empty">لا توجد استعلامات مطابقة للفلاتر المحددة.</td></tr> : null}
                                </tbody>
                            </table>
                        </div>
                    ) : null}
                </section>
            </> : (
                <section className="table-controls-wrapper search-insights-table">
                    <div className="controls-bar"><div><h3>طلبات الإبلاغ عند التوفر</h3><p>تظهر الطلبات الجديدة أولاً. يمكنكِ التواصل عبر واتساب أو الاتصال الهاتفي ثم تحديث الحالة.</p></div><label className="search-insights-filter"><span>الحالة</span><select value={requestStatus} onChange={(event) => setRequestStatus(event.target.value)}><option value="new">جديد</option><option value="contacted">تم التواصل</option><option value="available">تم التوفير</option><option value="closed">مغلق</option><option value="all">الكل</option></select></label></div>
                    {requestError ? <p className="search-insights-state search-insights-state--error">{requestError}</p> : null}
                    <div className="table-responsive"><table className="admin-data-table"><thead><tr><th>عبارة البحث</th><th>رقم التواصل</th><th>التاريخ</th><th>الحالة</th><th>المنتج المرتبط</th><th>إجراءات</th></tr></thead><tbody>
                        {requests.map((request) => (
                          <tr key={request.id}>
                            <td>
                              <strong className="search-insights-query">{request.search_query}</strong>
                              {request.internal_notes ? (
                                <div className="request-notes-bubble">
                                  <span className="material-symbols-outlined" aria-hidden="true">notes</span>
                                  <span>{request.internal_notes}</span>
                                </div>
                              ) : null}
                            </td>
                            <td>
                              <div className="phone-cell" dir="ltr">
                                <span className="material-symbols-outlined" style={{ fontSize: '1rem', color: 'var(--color-outline)' }} aria-hidden="true">phone</span>
                                <span>{request.contact_phone}</span>
                                <button
                                  type="button"
                                  className={`phone-copy-btn ${copiedRequestId === request.id ? 'copied' : ''}`}
                                  title="نسخ الرقم"
                                  onClick={() => handleCopyPhone(request.id, request.contact_phone)}
                                >
                                  <span className="material-symbols-outlined">
                                    {copiedRequestId === request.id ? 'done' : 'content_copy'}
                                  </span>
                                </button>
                              </div>
                            </td>
                            <td>{formatSearchDate(request.created_at)}</td>
                            <td>
                              <span className={`status-badge status-badge--${request.status}`}>
                                {request.status === 'new' && <span className="material-symbols-outlined" style={{ fontSize: '0.85rem' }}>fiber_new</span>}
                                {request.status === 'contacted' && <span className="material-symbols-outlined" style={{ fontSize: '0.85rem' }}>chat_bubble</span>}
                                {request.status === 'available' && <span className="material-symbols-outlined" style={{ fontSize: '0.85rem' }}>check_circle</span>}
                                {request.status === 'closed' && <span className="material-symbols-outlined" style={{ fontSize: '0.85rem' }}>cancel</span>}
                                {({ new: 'جديد', contacted: 'تم التواصل', available: 'تم التوفير', closed: 'مغلق' })[request.status]}
                              </span>
                              {request.status === 'closed' && request.close_reason && (
                                <small style={{ display: 'block', color: 'var(--color-outline)', fontSize: '0.65rem', marginTop: '2px', textAlign: 'right' }}>
                                  ({request.close_reason === 'customer_cancelled' ? 'ملغي من العميل' : 'أخرى'})
                                </small>
                              )}
                            </td>
                            <td>
                              {request.products?.title ? (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--color-on-surface)', fontWeight: '500' }}>
                                  <span className="material-symbols-outlined" style={{ fontSize: '0.95rem', color: 'var(--color-primary)' }}>link</span>
                                  {request.products.title}
                                </span>
                              ) : (
                                request.status === 'available' ? 'غير محدد' : (
                                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxWidth: '200px' }}>
                                    <input
                                      type="text"
                                      placeholder="بحث في المنتجات..."
                                      value={tableProductSearches[request.id] || ''}
                                      onChange={(e) => setTableProductSearches(current => ({ ...current, [request.id]: e.target.value }))}
                                      style={{ padding: '4px 8px', fontSize: '0.75rem', border: '1px solid var(--color-outline-variant)', borderRadius: 'var(--radius-sm)' }}
                                    />
                                    <select
                                      value={linkedProductIds[request.id] || ''}
                                      onChange={(event) => setLinkedProductIds((current) => ({ ...current, [request.id]: event.target.value }))}
                                      style={{ padding: '4px 8px', border: '1px solid var(--color-outline-variant)', borderRadius: 'var(--radius-md)' }}
                                    >
                                      <option value="">اختياري عند التوفر</option>
                                      {products
                                        .filter((product) => {
                                          const term = tableProductSearches[request.id] || ''
                                          return !term || normalizeArabic(product.title).includes(normalizeArabic(term))
                                        })
                                        .map((product) => (
                                          <option key={product.id} value={product.id}>{product.title}</option>
                                        ))
                                      }
                                    </select>
                                  </div>
                                )
                              )}
                            </td>
                            <td>
                              <div className="action-icons-wrapper">
                                <a
                                  className="action-pill-btn action-pill-btn--whatsapp"
                                  href={`https://wa.me/${request.contact_phone}`}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  <span className="material-symbols-outlined">chat</span>
                                  واتساب
                                </a>
                                <a
                                  className="action-pill-btn action-pill-btn--phone"
                                  href={`tel:+${request.contact_phone}`}
                                >
                                  <span className="material-symbols-outlined">call</span>
                                  اتصال
                                </a>
                                {request.status === 'new' ? (
                                  <button
                                    className="action-pill-btn action-pill-btn--contacted"
                                    type="button"
                                    onClick={() => openUpdateModal(request, 'contacted')}
                                  >
                                    <span className="material-symbols-outlined">mark_chat_read</span>
                                    تم التواصل
                                  </button>
                                ) : null}
                                {request.status === 'contacted' ? (
                                  <>
                                    <button
                                      className="action-pill-btn action-pill-btn--available"
                                      type="button"
                                      onClick={() => openUpdateModal(request, 'available')}
                                    >
                                      <span className="material-symbols-outlined">check</span>
                                      تم التوفير
                                    </button>
                                    <button
                                      className="action-pill-btn action-pill-btn--close"
                                      type="button"
                                      onClick={() => openUpdateModal(request, 'closed')}
                                    >
                                      <span className="material-symbols-outlined">close</span>
                                      إغلاق
                                    </button>
                                  </>
                                ) : null}
                              </div>
                            </td>
                          </tr>
                        ))}
                        {requests.length === 0 ? <tr><td colSpan="6" className="search-insights-empty">لا توجد طلبات بهذه الحالة.</td></tr> : null}
                    </tbody></table></div>
                </section>
            )}

            {modalData && (
                <div className="availability-modal-overlay" role="presentation">
                    <div className="availability-modal-backdrop" onClick={() => setModalData(null)} />
                    <section className="availability-modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title">
                        <header className="availability-modal-header">
                            <h3 id="modal-title">
                                {modalData.nextStatus === 'contacted' && <span className="material-symbols-outlined" style={{ color: 'var(--color-secondary)' }}>chat_bubble</span>}
                                {modalData.nextStatus === 'available' && <span className="material-symbols-outlined" style={{ color: '#10b981' }}>check_circle</span>}
                                {modalData.nextStatus === 'closed' && <span className="material-symbols-outlined" style={{ color: 'var(--color-error)' }}>cancel</span>}
                                تحديث حالة الطلب
                            </h3>
                            <button className="availability-modal-close" type="button" aria-label="إغلاق" onClick={() => setModalData(null)}>
                                ×
                            </button>
                        </header>
                        <form onSubmit={handleModalSubmit}>
                            <div className="availability-modal-body">
                                <div className="availability-modal-summary-card">
                                    <div className="availability-modal-summary-row">
                                        <span>عبارة البحث المطلوبة:</span>
                                        <strong>{modalData.request.search_query}</strong>
                                    </div>
                                    <div className="availability-modal-summary-row">
                                        <span>الحالة الجديدة:</span>
                                        <span className={`status-badge status-badge--${modalData.nextStatus}`}>
                                            {({ contacted: 'تم التواصل', available: 'تم التوفير', closed: 'مغلق' })[modalData.nextStatus]}
                                        </span>
                                    </div>
                                </div>

                                {modalData.nextStatus === 'available' && (
                                    <div className="availability-modal-field">
                                        <label htmlFor="modal-linked-product">المنتج المتوفر</label>
                                        <input
                                            type="text"
                                            placeholder="بحث سريع عن منتج..."
                                            value={modalProductSearch}
                                            onChange={(e) => setModalProductSearch(e.target.value)}
                                            style={{ marginBottom: '8px' }}
                                        />
                                        <select
                                            id="modal-linked-product"
                                            value={modalData.linkedProductId}
                                            onChange={(e) => setModalData({ ...modalData, linkedProductId: e.target.value })}
                                            required
                                        >
                                            <option value="">اختاري المنتج المتوفر...</option>
                                            {products
                                                .filter((product) => !modalProductSearch || normalizeArabic(product.title).includes(normalizeArabic(modalProductSearch)))
                                                .map((product) => (
                                                    <option key={product.id} value={product.id}>{product.title}</option>
                                                ))
                                            }
                                        </select>
                                        <p className="availability-modal-helper-text">حددي المنتج الذي تم توفيره للمتسوقة للرجوع إليه مستقبلاً.</p>
                                    </div>
                                )}

                                {modalData.nextStatus === 'closed' && (
                                    <div className="availability-modal-field">
                                        <label htmlFor="modal-close-reason">سبب الإغلاق</label>
                                        <select
                                            id="modal-close-reason"
                                            value={modalData.closeReason}
                                            onChange={(e) => setModalData({ ...modalData, closeReason: e.target.value })}
                                            required
                                        >
                                            <option value="customer_cancelled">إلغاء من قبل العميل</option>
                                            <option value="other">أسباب أخرى</option>
                                        </select>
                                        <p className="availability-modal-helper-text">اختاري السبب لتصنيف إغلاق الطلب في السجلات.</p>
                                    </div>
                                )}

                                <div className="availability-modal-field">
                                    <label htmlFor="modal-notes">ملاحظات داخلية (اختيارية)</label>
                                    <textarea
                                        id="modal-notes"
                                        value={modalData.notes}
                                        onChange={(e) => setModalData({ ...modalData, notes: e.target.value })}
                                        placeholder="اكتبي أي ملاحظات إدارية هنا للرجوع إليها..."
                                    />
                                    <p className="availability-modal-helper-text">هذه الملاحظات للاستخدام الإداري الداخلي فقط، ولن تظهر للعميل.</p>
                                </div>
                            </div>
                            <footer className="availability-modal-footer">
                                <button className="availability-modal-btn availability-modal-btn--cancel" type="button" onClick={() => setModalData(null)}>
                                    إلغاء
                                </button>
                                <button className="availability-modal-btn availability-modal-btn--submit" type="submit">
                                    تحديث الحالة
                                </button>
                            </footer>
                        </form>
                    </section>
                </div>
            )}

            {toastMessage && (
                <div className="admin-toast-notification" role="status" aria-live="polite">
                    <span className="material-symbols-outlined" style={{ color: '#059669', fontSize: '1.25rem' }} aria-hidden="true">check_circle</span>
                    <span>{toastMessage}</span>
                </div>
            )}
        </AdminLayout>
    )
}
