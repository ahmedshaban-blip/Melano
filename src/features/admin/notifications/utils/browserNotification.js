/**
 * Utility for Browser Web Push & Desktop Notifications
 */

export function isBrowserNotificationSupported() {
  return typeof window !== 'undefined' && 'Notification' in window
}

export function getNotificationPermissionStatus() {
  if (!isBrowserNotificationSupported()) return 'unsupported'
  return Notification.permission
}

export async function requestBrowserNotificationPermission() {
  if (!isBrowserNotificationSupported()) return 'unsupported'
  try {
    const permission = await Notification.requestPermission()
    return permission
  } catch (err) {
    console.error('Error requesting notification permission:', err)
    return Notification.permission
  }
}

export function sendBrowserNotification(title, options = {}) {
  if (!isBrowserNotificationSupported() || Notification.permission !== 'granted') {
    return null
  }

  try {
    const defaultIcon = '/favicon.ico'
    const notification = new Notification(title, {
      icon: options.icon || defaultIcon,
      badge: options.badge || defaultIcon,
      body: options.body || '',
      tag: options.tag || 'melano-notification',
      renotify: true,
      dir: 'rtl',
      lang: 'ar',
      ...options
    })

    if (options.url) {
      notification.onclick = (event) => {
        event.preventDefault()
        window.focus()
        if (options.url.startsWith('/')) {
          window.location.href = options.url
        } else {
          window.open(options.url, '_blank')
        }
        notification.close()
      }
    }

    return notification
  } catch (err) {
    console.error('Error sending browser notification:', err)
    return null
  }
}
