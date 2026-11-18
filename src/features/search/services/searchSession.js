const SESSION_STORAGE_KEY = 'melano_search_session_id'

function createSessionId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return crypto.randomUUID()
    }

    return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function searchSessionId() {
    if (typeof window === 'undefined') return createSessionId()

    const existingId = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (existingId) return existingId

    const nextId = createSessionId()
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, nextId)
    return nextId
}
