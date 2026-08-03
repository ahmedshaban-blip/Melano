import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { isAdminUser } from '../../services/authService.js'
import { AdminRealtimeProvider } from '../../context/AdminRealtimeContext.jsx'
import { MelanoLoader } from '../common/MelanoLoader.jsx'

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
