import { ShippingFeeRow } from './ShippingFeeRow.jsx'
import { CodFeeRow } from './CodFeeRow.jsx'
import { CustomerServicePhoneRow } from './CustomerServicePhoneRow.jsx'
import { FreeShippingRow } from './FreeShippingRow.jsx'
import { WalletNumberRow } from './WalletNumberRow.jsx'
import { InstapayRow } from './InstapayRow.jsx'
import { MinStockLevelRow } from './MinStockLevelRow.jsx'

export function SettingsPanelBody(props) {
  return (
    <div className="admin-settings-panel__body">
      <ShippingFeeRow {...props} />
      <CodFeeRow {...props} />
      <CustomerServicePhoneRow {...props} />
      <FreeShippingRow {...props} />
      <WalletNumberRow {...props} />
      <InstapayRow {...props} />
      <MinStockLevelRow {...props} />
    </div>
  )
}
