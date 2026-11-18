import { supabase } from '../../../lib/supabaseClient.js'
import { normalizeStatusEnum } from './availabilityStatus.js'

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
