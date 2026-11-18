import { supabase } from '../../../lib/supabaseClient.js'
import { normalizeStatusEnum } from './availabilityStatus.js'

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
