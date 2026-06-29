import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthSession } from '../../hooks/useAuthSession.js'
import { isAdminUser } from '../../services/authService.js'
import { AdminRealtimeProvider } from '../../context/AdminRealtimeContext.jsx'

export function AdminRoute() {
    const location = useLocation()
    const { isLoadingSession, user } = useAuthSession()

    if (isLoadingSession) {
        return <p className="auth-route-status">جاري التحقق من صلاحيات الدخول...</p>
    }

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />
    }

    if (!isAdminUser(user)) {
        return <Navigate to="/account" replace />
    }

    return (
        <AdminRealtimeProvider>
            <Outlet />
        </AdminRealtimeProvider>
    )
}
