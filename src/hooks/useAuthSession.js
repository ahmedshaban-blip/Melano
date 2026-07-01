import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'

let cachedAuthUser = null
let hasResolvedInitialAuthSession = false

export function useAuthSession() {
    const [isLoadingSession, setIsLoadingSession] = useState(!hasResolvedInitialAuthSession)
    const [user, setUser] = useState(cachedAuthUser)

    useEffect(() => {
        let isMounted = true

        async function loadCurrentUser() {
            const { data, error } = await supabase.auth.getUser()

            if (!error) {
                cachedAuthUser = data.user ?? null
                hasResolvedInitialAuthSession = true
            }

            if (isMounted && !error) {
                setUser(data.user)
            }

            if (isMounted) {
                setIsLoadingSession(false)
            }
        }

        loadCurrentUser()

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            cachedAuthUser = session?.user ?? null
            hasResolvedInitialAuthSession = true
            setUser(session?.user ?? null)
            setIsLoadingSession(false)
        })

        return () => {
            isMounted = false
            subscription.unsubscribe()
        }
    }, [])

    return { isLoadingSession, user }
}
