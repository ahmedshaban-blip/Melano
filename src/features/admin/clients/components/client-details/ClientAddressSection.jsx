import { renderClientAddress } from './renderClientAddress.jsx'

export function ClientAddressSection({ address }) {
  return (
    <div>
      <h5 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px' }}>العنوان المسجل</h5>
      {renderClientAddress(address)}
    </div>
  )
}
