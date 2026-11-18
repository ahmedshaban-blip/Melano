import { useAuthCallbackHandler } from '../hooks/useAuthCallbackHandler.js'
import { AuthCallbackErrorState } from '../components/AuthCallbackErrorState.jsx'

export default function AuthCallbackPage() {
    const { errorMessage } = useAuthCallbackHandler()

    if (errorMessage) {
        return <AuthCallbackErrorState errorMessage={errorMessage} />
    }

    return (
        <p className="auth-route-status">
            جاري تأكيد الحساب وإكمال تسجيل الدخول...
        </p>
    )
}
