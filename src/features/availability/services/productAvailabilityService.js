import { supabase } from '../../../lib/supabaseClient.js'
export { normalizeEgyptianPhone } from '../utils/phoneNumbers.js'

export const AVAILABILITY_STATUS_MAP = {
    new: 'جديد',
    contacted: 'تم التواصل',
    available: 'تم التوفير',
    closed: 'مغلق',
}

export const AVAILABILITY_STATUS_REVERSE_MAP = {
    'جديد': 'new',
    'تم التواصل': 'contacted',
    'تم التوفير': 'available',
    'مغلق': 'closed',
}

export function normalizeStatusEnum(status) {
    if (!status) return 'new'
    if (AVAILABILITY_STATUS_MAP[status]) return status
    return AVAILABILITY_STATUS_REVERSE_MAP[status] || status
}

export function getStatusArabicLabel(status) {
    const normalized = normalizeStatusEnum(status)
    return AVAILABILITY_STATUS_MAP[normalized] || status || 'جديد'
}

function friendlyRequestError(error) {
    const code = error?.message || ''
    if (code.includes('DUPLICATE_OPEN_REQUEST')) return 'تم تسجيل طلب مفتوح بالفعل لهذا المنتج. سنتواصل معكِ قريباً.'
    if (code.includes('RATE_LIMITED')) return 'يمكنكِ تسجيل طلبين فقط خلال 24 ساعة لهذا الرقم.'
    if (code.includes('INVALID_EGYPTIAN_PHONE')) return 'أدخلي رقماً مصرياً صحيحاً مثل 01012345678.'
    if (code.includes('CONSENT_REQUIRED')) return 'يرجى الموافقة على استخدام رقمكِ للتواصل.'
    return 'تعذر تسجيل طلبكِ الآن. يرجى المحاولة مرة أخرى.'
}

export async function fetchCustomerPhone(userId) {
    const { data, error } = await supabase
        .from('customers')
        .select('phone')
        .eq('id', userId)
        .maybeSingle()

    if (error) throw error
    return data?.phone || ''
}

export async function submitAvailabilityRequest({ query, phone, consented }) {
    const { data, error } = await supabase.rpc('submit_product_availability_request', {
        requested_query: query,
        requested_phone: phone,
        has_consented: consented,
    })

    if (error) throw new Error(friendlyRequestError(error))
    return data
}

export async function fetchAvailabilityRequests(status = 'new') {
    let request = supabase
        .from('product_availability_requests')
        .select('id, search_query, contact_phone, status, linked_product_id, internal_notes, close_reason, created_at, updated_at, products(title)')
        .order('created_at', { ascending: false })

    const normalizedStatus = normalizeStatusEnum(status)
    if (normalizedStatus !== 'all') request = request.eq('status', normalizedStatus)
    const { data, error } = await request
    if (error) throw error
    return data || []
}

export async function fetchNewAvailabilityRequestCount() {
    const { count, error } = await supabase
        .from('product_availability_requests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'new')
    if (error) throw error
    return count || 0
}

export async function updateAvailabilityRequest({ id, status, linkedProductId, notes, closeReason }) {
    const normalizedStatus = normalizeStatusEnum(status)
    
    // Attempt backend RPC first
    try {
        const { data, error } = await supabase.rpc('update_product_availability_request', {
            request_id: id,
            next_status: normalizedStatus,
            next_linked_product_id: linkedProductId || null,
            next_internal_notes: notes || '',
            next_close_reason: closeReason || null,
        })
        if (!error) return data
    } catch {
        // Fallback to table update if RPC fails
    }

    // Fallback direct table update for table persistence
    const updatePayload = {
        status: normalizedStatus,
        linked_product_id: linkedProductId || null,
        internal_notes: notes || '',
        close_reason: normalizedStatus === 'closed' ? closeReason || null : null,
        updated_at: new Date().toISOString(),
    }
    const { data: updateData, error: updateError } = await supabase
        .from('product_availability_requests')
        .update(updatePayload)
        .eq('id', id)
        .select()
    
    if (updateError) throw updateError
    return updateData
}

export function subscribeToAvailabilityRequests(onChange) {
    const existingChannels = typeof supabase.getChannels === 'function' ? supabase.getChannels() : []
    const existingChannel = existingChannels.find(ch => ch.name === 'product-availability-requests' || ch.topic === 'realtime:product-availability-requests')
    if (existingChannel) {
        supabase.removeChannel(existingChannel)
    }
    return supabase
        .channel('product-availability-requests')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'product_availability_requests' }, onChange)
        .subscribe()
}

export function removeAvailabilityRequestChannel(channel) {
    return supabase.removeChannel(channel)
}

