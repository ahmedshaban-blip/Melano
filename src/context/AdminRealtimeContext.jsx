import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { supabase } from '../lib/supabaseClient.js'
import { formatCurrency } from '../services/productService.js'
import notificationSound from '../assets/mixkit-long-pop-2358.wav'

const AdminRealtimeContext = createContext(null)

function formatPreciseArabicDate(dateInput) {
  if (!dateInput) return 'الآن'

  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(dateInput))
  } catch {
    return String(dateInput)
  }
}

function createRealtimeActivity({ id, title, desc, type = 'primary', timestamp = new Date() }) {
  const normalizedTimestamp = timestamp instanceof Date ? timestamp : new Date(timestamp)

  return {
    id,
    title,
    desc,
    type,
    time: 'الآن',
    timestamp: normalizedTimestamp,
    absoluteTime: formatPreciseArabicDate(normalizedTimestamp),
    isNew: true,
  }
}

export function AdminRealtimeProvider({ children }) {
  const [realtimeNotifications, setRealtimeNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('melano_realtime_notifications')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [readNotifications, setReadNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem('melano_read_notification_ids')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [isRealtimeConnected, setIsRealtimeConnected] = useState(false)
  const [audioNotice, setAudioNotice] = useState('مفعّل للتنبيهات الجديدة')
  const notificationAudioRef = useRef(null)

  const knownActivityIdsRef = useRef(new Set(
    (() => {
      try {
        const saved = localStorage.getItem('melano_realtime_notifications')
        const items = saved ? JSON.parse(saved) : []
        return items.map(n => n.id)
      } catch {
        return []
      }
    })()
  ))

  const listenersRef = useRef([])

  const subscribeToActivity = (listener) => {
    listenersRef.current.push(listener)
    return () => {
      listenersRef.current = listenersRef.current.filter(l => l !== listener)
    }
  }

  const markAsRead = (id) => {
    setReadNotifications(prev => {
      if (prev.includes(id)) return prev
      return [...prev, id]
    })
  }

  const markAllAsRead = (ids = []) => {
    setReadNotifications(prev => {
      const next = [...prev]
      ids.forEach(id => {
        if (!next.includes(id)) {
          next.push(id)
        }
      })
      return next
    })
  }

  const unreadCount = realtimeNotifications.filter(n => !readNotifications.includes(n.id)).length

  useEffect(() => {
    try {
      localStorage.setItem('melano_realtime_notifications', JSON.stringify(realtimeNotifications))
    } catch (err) {
      console.error('Failed to save realtime notifications:', err)
    }
  }, [realtimeNotifications])

  useEffect(() => {
    try {
      localStorage.setItem('melano_read_notification_ids', JSON.stringify(readNotifications))
    } catch (err) {
      console.error('Failed to save read notification ids:', err)
    }
  }, [readNotifications])

  useEffect(() => {
    notificationAudioRef.current = new Audio(notificationSound)
    notificationAudioRef.current.preload = 'auto'

    return () => {
      if (notificationAudioRef.current) {
        notificationAudioRef.current.pause()
        notificationAudioRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    async function playNotificationSound() {
      if (!notificationAudioRef.current) return

      try {
        notificationAudioRef.current.currentTime = 0
        await notificationAudioRef.current.play()
        setAudioNotice('تم تشغيل صوت التنبيه بنجاح')
      } catch (err) {
        console.warn('Audio playback blocked by browser:', err)
        setAudioNotice('المتصفح حظر تشغيل الصوت تلقائياً حتى أول تفاعل منك')
      }
    }

    async function enrichOrderActivity(orderRow) {
      let customerName = 'عميل جديد'

      if (orderRow.customer_id) {
        const { data } = await supabase
          .from('customers')
          .select('full_name')
          .eq('id', orderRow.customer_id)
          .maybeSingle()

        if (data?.full_name) {
          customerName = data.full_name
        }
      }

      return createRealtimeActivity({
        id: `order-${orderRow.id}`,
        title: `طلب جديد رقم #${orderRow.order_number || String(orderRow.id).slice(0, 8)}`,
        desc: `${customerName} أرسل طلباً جديداً بقيمة ${formatCurrency(Number(orderRow.total_amount) || 0)}`,
        type: 'primary',
        timestamp: orderRow.placed_at || orderRow.created_at || new Date(),
      })
    }

    function createCustomerActivity(customerRow) {
      return createRealtimeActivity({
        id: `customer-${customerRow.id}`,
        title: 'عميل جديد',
        desc: `${customerRow.full_name || 'عميل جديد'} أنشأ حساباً جديداً في المتجر`,
        type: 'secondary',
        timestamp: customerRow.created_at || new Date(),
      })
    }

    function createProductActivity(productRow) {
      return createRealtimeActivity({
        id: `product-${productRow.id}`,
        title: 'منتج جديد',
        desc: `تمت إضافة ${productRow.title || 'منتج جديد'} إلى الكتالوج`,
        type: 'secondary',
        timestamp: productRow.created_at || productRow.updated_at || new Date(),
      })
    }

    function createStockActivity(productRow) {
      return createRealtimeActivity({
        id: `stock-${productRow.id}-${new Date(productRow.updated_at || productRow.created_at || new Date()).getTime()}`,
        title: 'تنبيه مخزون فوري',
        desc: `${productRow.title || 'منتج'} وصل إلى مستوى منخفض في المخزون، المتبقي ${productRow.quantity ?? 0} قطعة`,
        type: 'tertiary',
        timestamp: productRow.updated_at || productRow.created_at || new Date(),
      })
    }

    async function pushRealtimeActivity(nextActivity) {
      if (!nextActivity || knownActivityIdsRef.current.has(nextActivity.id)) return

      knownActivityIdsRef.current.add(nextActivity.id)
      setRealtimeNotifications(current => [nextActivity, ...current].slice(0, 12))

      // Trigger all custom active page listeners
      listenersRef.current.forEach(listener => {
        try {
          listener(nextActivity)
        } catch (err) {
          console.error('Error in activity listener:', err)
        }
      })

      await playNotificationSound()
    }

    const channel = supabase
      .channel('admin-dashboard-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, async (payload) => {
        await pushRealtimeActivity(await enrichOrderActivity(payload.new))
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'customers' }, async (payload) => {
        await pushRealtimeActivity(createCustomerActivity(payload.new))
      })
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'products' }, async (payload) => {
        await pushRealtimeActivity(createProductActivity(payload.new))
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'products' }, async (payload) => {
        const previousQuantity = Number(payload.old?.quantity ?? 0)
        const nextQuantity = Number(payload.new?.quantity ?? 0)

        if (nextQuantity <= 10 && previousQuantity !== nextQuantity) {
          await pushRealtimeActivity(createStockActivity(payload.new))
        }
      })
      .subscribe((status) => {
        setIsRealtimeConnected(status === 'SUBSCRIBED')
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return (
    <AdminRealtimeContext.Provider
      value={{
        realtimeNotifications,
        setRealtimeNotifications,
        isRealtimeConnected,
        audioNotice,
        setAudioNotice,
        notificationAudioRef,
        subscribeToActivity,
        unreadCount,
        readNotifications,
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </AdminRealtimeContext.Provider>
  )
}

export function useAdminRealtime() {
  const context = useContext(AdminRealtimeContext)
  if (!context) {
    throw new Error('useAdminRealtime must be used within an AdminRealtimeProvider')
  }
  return context
}
