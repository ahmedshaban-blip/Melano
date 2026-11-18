export function ClientWhatsAppButton({ whatsappUrl }) {
  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="submit-btn"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        backgroundColor: '#25D366',
        color: '#ffffff',
        textDecoration: 'none',
        borderRadius: '24px',
        padding: '12px',
        fontWeight: 'bold',
        fontSize: '14px',
        boxShadow: '0 4px 12px rgba(37, 211, 102, 0.3)'
      }}
    >
      <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>chat</span>
      تواصل عبر WhatsApp مع العميل
    </a>
  )
}
