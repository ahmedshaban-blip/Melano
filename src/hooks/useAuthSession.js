import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'

export function useAuthSession() {
    const [isLoadingSession, setIsLoadingSession] = useState(true)
    const [user, setUser] = useState(null)

    useEffect(() => {
        let isMounted = true

        async function loadCurrentUser() {
            const { data, error } = await supabase.auth.getUser()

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
