import { supabase } from '../../../../lib/supabaseClient.js'

export function subscribeToNotificationChanges(onChange, onStatusChange) {
  const existingChannels = typeof supabase.getChannels === 'function' ? supabase.getChannels() : []
  const existingChannel = existingChannels.find(ch => ch.name === 'admin-dashboard-notifications' || ch.topic === 'realtime:admin-dashboard-notifications')
  if (existingChannel) {
    supabase.removeChannel(existingChannel)
  }

  return supabase
    .channel('admin-dashboard-notifications')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, onChange)
    .subscribe(onStatusChange)
}

export function removeNotificationChannel(channel) {
  return supabase.removeChannel(channel)
}
