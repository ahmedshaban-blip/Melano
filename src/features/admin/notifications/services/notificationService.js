import { supabase } from '../../../../lib/supabaseClient.js'

export async function fetchNotifications({ limit = 80 } = {}) {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function markAsRead(activityId) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('activity_id', activityId)
  if (error) throw error
}

export async function markAllAsRead(activityIds = []) {
  if (!activityIds.length) return
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .in('activity_id', activityIds)
  if (error) throw error
}
