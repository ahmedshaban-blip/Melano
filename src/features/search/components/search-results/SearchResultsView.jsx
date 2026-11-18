import { SearchResultsHero } from './SearchResultsHero.jsx'
import { SearchResultsInitialEmpty } from './SearchResultsInitialEmpty.jsx'
import { SearchResultsBody } from './SearchResultsBody.jsx'
import { AvailabilityRequestDrawer } from './AvailabilityRequestDrawer.jsx'

export function SearchResultsView({ controller }) {
  const { query, inputValue, setInputValue, popularTags, handleSearchSubmit, handleTagClick } = controller

  return (
    <section className="search-results-page app-container">
      <SearchResultsHero
        query={query}
        inputValue={inputValue}
        popularTags={popularTags}
        onInputChange={setInputValue}
        onSearchSubmit={handleSearchSubmit}
        onTagClick={handleTagClick}
      />

      {!query ? (
        <SearchResultsInitialEmpty />
      ) : (
        <SearchResultsBody controller={controller} />
      )}
      {controller.isRequestFormOpen ? (
        <AvailabilityRequestDrawer
          query={query}
          requestPhone={controller.requestPhone}
          hasConsented={controller.hasConsented}
          requestError={controller.requestError}
          isRequestSubmitting={controller.isRequestSubmitting}
          onClose={() => controller.setIsRequestFormOpen(false)}
          onSubmit={controller.handleAvailabilitySubmit}
          onRequestPhoneChange={controller.setRequestPhone}
          onConsentChange={controller.setHasConsented}
        />
      ) : null}
    </section>
  )
}
