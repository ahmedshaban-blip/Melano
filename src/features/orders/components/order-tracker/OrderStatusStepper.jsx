import { ORDER_STATUS } from '../../constants/orderStatus.js'

const TRACKING_STEPS = [
  { key: ORDER_STATUS.NEW, label: 'تم الاستلام', icon: 'receipt_long' },
  { key: ORDER_STATUS.PROCESSING, label: 'قيد التجهيز', icon: 'inventory_2' },
  { key: ORDER_STATUS.SHIPPED, label: 'مع المندوب', icon: 'local_shipping' },
  { key: ORDER_STATUS.DELIVERED, label: 'تم التوصيل', icon: 'verified' },
]

function getStepIndex(status) {
  switch (status) {
    case ORDER_STATUS.NEW:
      return 0
    case ORDER_STATUS.PROCESSING:
      return 1
    case ORDER_STATUS.SHIPPED:
      return 2
    case ORDER_STATUS.DELIVERED:
    case ORDER_STATUS.COMPLETED:
    case 'تم التوصيل':
      return 3
    default:
      return 0
  }
}

export function OrderStatusStepper({ status, isCancelled }) {
  if (isCancelled) {
    return (
      <div
        style={{
          backgroundColor: 'rgba(186, 26, 26, 0.08)',
          color: '#ba1a1a',
          padding: '1rem',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.5rem',
          fontWeight: '600',
        }}
      >
        <span className="material-symbols-outlined" style={{ fontSize: '1.5rem' }}>
          cancel
        </span>
        <span>هذا الطلب ملغي.</span>
      </div>
    )
  }

  const currentStepIndex = getStepIndex(status)

  return (
    <div className="order-tracker-stepper" style={{ marginBottom: '2rem', padding: '1rem 0' }}>
      <div
        style={{
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          position: 'relative',
        }}
      >
        {/* Background Connecting Line */}
        <div
          style={{
            position: 'absolute',
            top: '20px',
            right: '10%',
            left: '10%',
            height: '3px',
            backgroundColor: 'var(--color-outline-variant)',
            zIndex: 1,
          }}
        />
        {/* Progress Bar Line */}
        <div
          style={{
            position: 'absolute',
            top: '20px',
            right: '10%',
            width: `${(currentStepIndex / (TRACKING_STEPS.length - 1)) * 80}%`,
            height: '3px',
            backgroundColor: 'var(--color-primary)',
            transition: 'width 0.4s ease',
            zIndex: 2,
          }}
        />

        {TRACKING_STEPS.map((step, idx) => {
          const isReached = idx <= currentStepIndex
          const isCurrent = idx === currentStepIndex
          return (
            <div
              key={step.key}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
                zIndex: 3,
                position: 'relative',
                flex: 1,
              }}
            >
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: isReached ? 'var(--color-primary)' : 'var(--color-surface)',
                  border: isReached
                    ? '2px solid var(--color-primary)'
                    : '2px solid var(--color-outline-variant)',
                  color: isReached ? '#ffffff' : 'var(--color-on-surface-variant)',
                  boxShadow: isCurrent ? '0 0 0 4px rgba(210, 121, 175, 0.28)' : 'none',
                  transition: 'all 0.3s ease',
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '1.25rem' }}>
                  {step.icon}
                </span>
              </div>
              <span
                style={{
                  fontSize: 'var(--font-size-body-sm)',
                  fontWeight: isCurrent ? '700' : isReached ? '600' : '400',
                  color: isReached ? 'var(--color-on-surface)' : 'var(--color-on-surface-variant)',
                  textAlign: 'center',
                }}
              >
                {step.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}