import { supabase } from '../../../lib/supabaseClient.js'

export async function currentUserId() {
    const { data: sessionUser, error: userError } = await supabase.auth.getUser()

    if (userError) {
        throw userError
    }

    return sessionUser.user?.id ?? null
}
