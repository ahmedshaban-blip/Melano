import { TRACKING_STEPS, getStepIndex } from './orderStatusSteps.js'
import { OrderStatusCancelledBanner } from './OrderStatusCancelledBanner.jsx'
import { OrderStatusStepNode } from './OrderStatusStepNode.jsx'

export function OrderStatusStepper({ status, isCancelled }) {
  if (isCancelled) {
    return <OrderStatusCancelledBanner />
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

        {TRACKING_STEPS.map((step, idx) => (
          <OrderStatusStepNode key={step.key} step={step} idx={idx} currentStepIndex={currentStepIndex} />
        ))}
      </div>
    </div>
  )
}
