function joinClassNames(...values) {
    return values.filter(Boolean).join(' ')
}

export function MelanoLoader({
    message = 'جاري التحميل...',
    className = '',
    minHeight = '40vh',
    fullscreen = false,
}) {
    return (
        <div
            className={joinClassNames('melano-loader-shell', fullscreen && 'melano-loader-shell--fullscreen', className)}
            style={{ minHeight }}
            role="status"
            aria-live="polite"
        >
            <div className="melano-loader" aria-hidden="true" />
            {message ? <p className="melano-loader__message">{message}</p> : null}
        </div>
    )
}
