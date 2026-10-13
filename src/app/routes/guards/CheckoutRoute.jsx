import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthSession } from '../../../features/auth/index.js'
import { MelanoLoader } from '../../../shared/ui/MelanoLoader.jsx'

/**
 * Authentication gate for the whole `/checkout/*` subtree (`/checkout/shipping`
 * and `/checkout/payment`).
 *
 * Checkout is a Customer (authenticated) capability, not a Visitor one — see
 * `docs/PRD.md:61-62`. That is enforced at the database as well:
 * `place_storefront_order` is granted EXECUTE to `authenticated` only
 * (`supabase/migrations/20261008120000_snapshot_order_item_images.sql:120-121`),
 * so an anonymous visitor could only ever have reached a raw Postgres privilege
 * error inside an Arabic storefront. This guard turns that into a login
 * redirect instead.
 *
 * Deliberately has NO admin branch, unlike `AdminRoute`: any signed-in user may
 * shop, including an admin, so this guard must not bounce anyone who already
 * holds a session. It only answers "is there a session?".
 *
 * The redirect carries `returnTo = pathname + search`, which is what preserves
 * `?quick_buy=<productId>` across the login round-trip. That is the whole point:
 * dropping the query would silently turn a quick buy into an empty cart.
 */
export function CheckoutRoute() {
    const location = useLocation()
    const { isLoadingSession, user } = useAuthSession()

    if (isLoadingSession) {
        return <MelanoLoader message="جاري التحقق من تسجيل الدخول..." fullscreen />
    }

    if (!user) {
        const returnTo = `${location.pathname}${location.search}`
        return <Navigate to={`/login?returnTo=${encodeURIComponent(returnTo)}`} replace state={{ from: location }} />
    }

    return <Outlet />
}