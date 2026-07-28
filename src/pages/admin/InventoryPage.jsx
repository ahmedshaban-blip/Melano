import { useNavigate } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { useInventoryData } from './inventory/hooks/useInventoryData.js'
import { InventoryMetrics } from './inventory/components/InventoryMetrics.jsx'
import { InventoryToolbar } from './inventory/components/InventoryToolbar.jsx'
import { InventoryTable } from './inventory/components/InventoryTable.jsx'
import { BulkDiscountModal } from './inventory/components/BulkDiscountModal.jsx'
import { QuickDiscountModal } from './inventory/components/QuickDiscountModal.jsx'
import { ConfirmModal } from '../../components/common/ConfirmModal.jsx'

export default function InventoryPage() {
  const navigate = useNavigate()
  const {
    errorMessage,
    searchTerm,
    setSearchTerm,
    searchFocused,
    setSearchFocused,
    deletingProductId,
    resettingProductId,
    isFilterOpen,
    setIsFilterOpen,
    selectedCategory,
    setSelectedCategory,
    selectedStatus,
    setSelectedStatus,
    selectedBrand,
    setSelectedBrand,
    sortBy,
    setSortBy,
    isExporting,
    isBulkDiscountOpen,
    setIsBulkDiscountOpen,
    isApplyingDiscount,
    quickDiscountProduct,
    setQuickDiscountProduct,
    isSavingQuickDiscount,
    confirmModal,
    closeConfirmModal,
    currentPage,
    setCurrentPage,
    totalProductsCount,
    activeBrandsCount,
    lowStockCount,
    totalInventoryValue,
    categoriesList,
    brandsList,
    sortedProducts,
    totalPages,
    paginatedProducts,
    handleExport,
    handleResetFilters,
    productDeleted,
    handleResetProductDiscount,
    handleReapplyProductDiscount,
    handleApplyBulkDiscount,
    handleClearBulkDiscounts,
    handleSaveQuickDiscount,
    isLoading,
  } = useInventoryData()

  const itemsPerPage = 10
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage

  return (
    <AdminLayout>
      <header className="dashboard-header">
        <div>
          <h2>مخزون المنتجات</h2>
          <p className="text-on-surface-variant font-body-md">إدارة كتالوج المنتجات الفاخرة ومستويات المخزون.</p>
        </div>
        <div className="header-actions">
          <button className="add-product-btn" onClick={() => navigate('/admin/inventory/add')}>
            <span className="material-symbols-outlined">add</span>
            إضافة منتج
          </button>
        </div>
      </header>

      {errorMessage ? (
        <div className="luxury-dashboard-card" style={{ marginBottom: '24px', color: 'var(--color-error)', padding: '16px' }}>
          {errorMessage}
        </div>
      ) : null}

      <InventoryMetrics
        totalProductsCount={totalProductsCount}
        activeBrandsCount={activeBrandsCount}
        lowStockCount={lowStockCount}
        totalInventoryValue={totalInventoryValue}
      />

      <section className="table-controls-wrapper">
        <InventoryToolbar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchFocused={searchFocused}
          setSearchFocused={setSearchFocused}
          isFilterOpen={isFilterOpen}
          setIsFilterOpen={setIsFilterOpen}
          isExporting={isExporting}
          handleExport={handleExport}
          onOpenBulkDiscount={() => setIsBulkDiscountOpen(true)}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          categoriesList={categoriesList}
          selectedBrand={selectedBrand}
          setSelectedBrand={setSelectedBrand}
          brandsList={brandsList}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          sortBy={sortBy}
          setSortBy={setSortBy}
          handleResetFilters={handleResetFilters}
        />

        <InventoryTable
          isLoading={isLoading}
          paginatedProducts={paginatedProducts}
          deletingProductId={deletingProductId}
          resettingProductId={resettingProductId}
          onDeleteProduct={productDeleted}
          onResetProductDiscount={handleResetProductDiscount}
          onReapplyProductDiscount={handleReapplyProductDiscount}
          onOpenQuickDiscount={(prod) => setQuickDiscountProduct(prod)}
          sortedProductsCount={sortedProducts.length}
          startIndex={startIndex}
          endIndex={endIndex}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalPages={totalPages}
        />
      </section>

      <BulkDiscountModal
        isOpen={isBulkDiscountOpen}
        onClose={() => setIsBulkDiscountOpen(false)}
        targetCount={sortedProducts.length}
        onApplyDiscount={handleApplyBulkDiscount}
        onClearDiscounts={handleClearBulkDiscounts}
        isProcessing={isApplyingDiscount}
      />

      <QuickDiscountModal
        isOpen={Boolean(quickDiscountProduct)}
        onClose={() => setQuickDiscountProduct(null)}
        product={quickDiscountProduct}
        onSave={handleSaveQuickDiscount}
        isSaving={isSavingQuickDiscount}
      />

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={closeConfirmModal}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        confirmText={confirmModal.confirmText}
        confirmVariant={confirmModal.confirmVariant}
        icon={confirmModal.icon}
        isLoading={confirmModal.isLoading}
      />
    </AdminLayout>
  )
}
