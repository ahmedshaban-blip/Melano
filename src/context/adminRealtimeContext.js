import { createContext, useContext } from 'react'

export const AdminRealtimeContext = createContext(null)

export function useAdminRealtime() {
    const context = useContext(AdminRealtimeContext)

    if (!context) {
        throw new Error('useAdminRealtime must be used within an AdminRealtimeProvider')
    }

    return context
}
