import { supabase } from '../../../lib/supabaseClient.js'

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
