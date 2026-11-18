export function profileToEditForm(profile) {
    return {
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
    }
}
