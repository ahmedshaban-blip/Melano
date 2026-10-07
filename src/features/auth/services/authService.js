import { supabase } from '../../../lib/supabaseClient.js'

const adminRole = 'admin'

export async function signInWithEmailPassword(credentials) {
    const { data, error } = await supabase.auth.signInWithPassword(credentials)

    if (error) {
        throw error
    }

    return data.user
}

export async function signInWithGoogle() {
    const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
            redirectTo: `${window.location.origin}/auth/callback`,
        },
    })

    if (error) {
        throw error
    }
}

export async function signUpWithEmailPassword({ email, password, firstName, lastName }) {
    const fullName = `${firstName} ${lastName}`.trim()
    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            data: {
                first_name: firstName,
                last_name: lastName,
                full_name: fullName,
            },
        },
    })

    if (error) {
        throw error
    }
}

export function isAdminUser(user) {
    return user?.app_metadata?.role === adminRole
}

export async function currentUser() {
    const { data, error } = await supabase.auth.getUser()

    if (error) {
        throw error
    }

    return data.user
}

export function exchangeCodeForSession(code) {
    return supabase.auth.exchangeCodeForSession(code)
}

export function getAuthUserResult() {
    return supabase.auth.getUser()
}

export function subscribeToAuthStateChange(onChange) {
    return supabase.auth.onAuthStateChange(onChange)
}

export function signOut() {
    return supabase.auth.signOut()
}
