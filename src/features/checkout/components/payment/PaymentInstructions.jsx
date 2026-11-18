import { Icon } from './PaymentIcon.jsx'

export function PaymentInstructions({ instructions }) {
  return (
    <div className="payment-instructions">
      <h3>التعليمات</h3>
      <ul>
        {instructions.map((instruction) => (
          <li key={instruction}>
            <Icon>check_circle</Icon>
            <span>{instruction}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
