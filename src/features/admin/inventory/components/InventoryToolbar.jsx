import { InventoryToolbarSearch } from './inventory-toolbar/InventoryToolbarSearch.jsx'
import { InventoryToolbarActions } from './inventory-toolbar/InventoryToolbarActions.jsx'
import { InventoryFilterPanel } from './inventory-toolbar/InventoryFilterPanel.jsx'

export function InventoryToolbar({
  searchTerm,
  setSearchTerm,
  searchFocused,
  setSearchFocused,
  isFilterOpen,
  setIsFilterOpen,
  isExporting,
  handleExport,
  onOpenBulkDiscount,
  onOpenImageAudit,
  selectedCategory,
  setSelectedCategory,
  categoriesList,
  selectedBrand,
  setSelectedBrand,
  brandsList,
  selectedStatus,
  setSelectedStatus,
  sortBy,
  setSortBy,
  handleResetFilters,
}) {
  return (
    <>
      <div className="controls-bar">
        <InventoryToolbarSearch
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchFocused={searchFocused}
          setSearchFocused={setSearchFocused}
        />
        <InventoryToolbarActions
          isFilterOpen={isFilterOpen}
          setIsFilterOpen={setIsFilterOpen}
          isExporting={isExporting}
          handleExport={handleExport}
          onOpenBulkDiscount={onOpenBulkDiscount}
          onOpenImageAudit={onOpenImageAudit}
        />
      </div>

      {isFilterOpen && (
        <InventoryFilterPanel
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
      )}
    </>
  )
}
