export function AccountAuthIcon() {
    return (
        <div
            aria-hidden="true"
            style={{
                width: '4.5rem',
                height: '4.5rem',
                borderRadius: '999px',
                display: 'grid',
                placeItems: 'center',
                background: 'linear-gradient(135deg, rgba(253, 240, 247, 0.98), rgba(242, 214, 232, 0.72))',
                border: '1px solid rgba(176, 75, 134, 0.22)',
                color: '#742554',
            }}
        >
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M5 20a7 7 0 0 1 14 0" />
            </svg>
        </div>
    )
}
