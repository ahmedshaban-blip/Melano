import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { currentUser, isAdminUser } from '../../services/authService.js'

export default function AuthCallbackPage() {
    const navigate = useNavigate()

    useEffect(() => {
        async function redirectAuthenticatedUser() {
            const authenticatedUser = await currentUser()
            navigate(isAdminUser(authenticatedUser) ? '/admin' : '/account', { replace: true })
        }

        redirectAuthenticatedUser()
    }, [navigate])

    return <p className="auth-route-status">جاري إكمال تسجيل الدخول بواسطة Google...</p>
}
