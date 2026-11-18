function arabicDate(dateValue) {
    return new Intl.DateTimeFormat('ar-EG', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    }).format(new Date(dateValue))
}

function customerAvatarClass(index) {
    const avatarClasses = [
        'bg-secondary-fixed text-on-secondary-fixed',
        'bg-primary-fixed-dim text-on-primary-fixed',
        'bg-surface-dim text-on-surface',
    ]

    return avatarClasses[index % avatarClasses.length]
}

export { arabicDate, customerAvatarClass }
