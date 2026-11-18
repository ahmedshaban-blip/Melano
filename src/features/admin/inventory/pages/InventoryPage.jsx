import { useNavigate } from 'react-router-dom'
import { useInventoryData } from '../hooks/useInventoryData.js'
import { InventoryMetrics } from '../components/InventoryMetrics.jsx'
import { InventoryPageHeader } from './inventory-page/InventoryPageHeader.jsx'
import { InventoryPageControls } from './inventory-page/InventoryPageControls.jsx'
import { InventoryPageModals } from './inventory-page/InventoryPageModals.jsx'

export default function InventoryPage() {
  const navigate = useNavigate()
  const inventory = useInventoryData()

  return (
    <>
      <InventoryPageHeader
        errorMessage={inventory.errorMessage}
        onAddProduct={() => navigate('/admin/inventory/add')}
      />

      <InventoryMetrics
        totalProductsCount={inventory.totalProductsCount}
        activeBrandsCount={inventory.activeBrandsCount}
        lowStockCount={inventory.lowStockCount}
        totalInventoryValue={inventory.totalInventoryValue}
      />

      <InventoryPageControls
        inventory={inventory}
        onOpenImageAudit={() => navigate('/admin/inventory/image-audit')}
      />

      <InventoryPageModals inventory={inventory} />
    </>
  )
}
