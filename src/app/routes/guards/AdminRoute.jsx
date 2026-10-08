import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { isAdminUser, useAuthSession } from '../../../features/auth/index.js'
import { AdminRealtimeProvider } from '../../../features/admin/notifications/index.js'
import { MelanoLoader } from '../../../shared/ui/MelanoLoader.jsx'

export function AdminRoute() {
    const location = useLocation()
    const { isLoadingSession, user } = useAuthSession()

    if (isLoadingSession) {
        return <MelanoLoader message="جاري التحقق من صلاحيات الدخول..." fullscreen />
    }

    if (!user) {
        const returnTo = `${location.pathname}${location.search}`
        return <Navigate to={`/login?returnTo=${encodeURIComponent(returnTo)}`} replace state={{ from: location }} />
    }

    if (!isAdminUser(user)) {
        return <Navigate to={`/account${location.search}`} replace />
    }

    return (
        <AdminRealtimeProvider>
            <Outlet />
        </AdminRealtimeProvider>
    )
}
