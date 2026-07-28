import { supabase } from '../lib/supabaseClient.js'
import { sendBrowserNotification } from '../utils/browserNotification.js'

const LOCAL_STORAGE_KEY = 'melano_admin_activities_v2'

export function getStoredActivities() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
    if (raw) {
      return JSON.parse(raw)
    }
  } catch (err) {
    console.error('Error reading activities from localStorage:', err)
  }
  return []
}

export function saveStoredActivities(activities) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(activities.slice(0, 100)))
  } catch (err) {
    console.error('Error saving activities to localStorage:', err)
  }
}

export async function fetchActivityLogs() {
  const localActivities = getStoredActivities()

  try {
    // Attempt fetching from Supabase activity_logs table if configured
    const { data: remoteLogs, error } = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)

    if (!error && remoteLogs && remoteLogs.length > 0) {
      const formatted = remoteLogs.map(log => ({
        id: log.id,
        type: log.type || 'order',
        title: log.title,
        desc: log.description || log.desc,
        time: log.relative_time || 'منذ قليل',
        absoluteTime: log.created_at ? new Date(log.created_at).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) : '',
        isRead: log.is_read ?? false,
        isNew: log.is_new ?? false,
        entityId: log.entity_id,
        actionUrl: log.action_url,
        createdAt: log.created_at
      }))

      // Merge remote with local deduplicating by ID
      const mergedMap = new Map()
      localActivities.forEach(item => mergedMap.set(item.id, item))
      formatted.forEach(item => mergedMap.set(item.id, item))

      const merged = Array.from(mergedMap.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      saveStoredActivities(merged)
      return merged
    }
  } catch {
    // Ignore error if table is not created yet, fall back to local
  }

  return localActivities
}

export async function logActivity({ id, type, title, desc, actionUrl, entityId, isRead = false, sendNotification = true }) {
  const activityId = id || `${type || 'event'}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`
  const now = new Date()

  const newActivity = {
    id: activityId,
    type: type || 'order',
    title,
    desc,
    time: 'الآن',
    absoluteTime: now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    isRead,
    isNew: true,
    entityId,
    actionUrl,
    createdAt: now.toISOString()
  }

  // Update local storage
  const existing = getStoredActivities()
  const filtered = existing.filter(a => a.id !== activityId)
  const updated = [newActivity, ...filtered]
  saveStoredActivities(updated)

  // Send desktop notification if enabled
  if (sendNotification) {
    sendBrowserNotification(title, {
      body: desc,
      url: actionUrl || '/admin',
      tag: activityId
    })
  }

  // Attempt sync to Supabase (silent fallback)
  try {
    await supabase.from('activity_logs').insert({
      id: activityId,
      type: type || 'order',
      title,
      description: desc,
      action_url: actionUrl,
      entity_id: entityId,
      is_read: isRead,
      created_at: now.toISOString()
    })
  } catch {
    // Ignore if table does not exist
  }

  return newActivity
}
