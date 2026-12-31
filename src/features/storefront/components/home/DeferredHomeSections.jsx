import { CategoryCards } from './CategoryCards.jsx'
import { ArrivalGrid, SaleGrid } from './ProductSections.jsx'
import { PromotionBanner } from './PromotionBanner.jsx'
import { BeautyConsultation, BrandsMarquee, HomeFooter } from './HomeBrandContact.jsx'
import { SectionSkeleton } from './homeMotion.jsx'

export function DeferredHomeSections({ sectionsReady, dynamicCategories, isLoading, dynamicArrivals, dynamicSaleItems, customerPhone, gridProps }) {
  return (
    <>
      {sectionsReady >= 1 ? (
        <CategoryCards categories={dynamicCategories} isLoading={isLoading} />
      ) : (
        <SectionSkeleton wrapperClassName="home-section" height="34rem" />
      )}
      {sectionsReady >= 1 ? (
        <ArrivalGrid products={dynamicArrivals} isLoading={isLoading} {...gridProps} />
      ) : (
        <SectionSkeleton wrapperClassName="home-section home-section--muted" height="38rem" />
      )}
      {sectionsReady >= 2 ? (
        <PromotionBanner />
      ) : (
        <SectionSkeleton wrapperClassName="home-promo" height="100%" />
      )}
      {sectionsReady >= 1 ? (
        <SaleGrid products={dynamicSaleItems} isLoading={isLoading} {...gridProps} />
      ) : (
        <SectionSkeleton wrapperClassName="home-section" height="38rem" />
      )}
      {sectionsReady >= 2 ? (
        <BrandsMarquee />
      ) : (
        <SectionSkeleton wrapperClassName="home-brands" height="6rem" />
      )}
      {sectionsReady >= 3 ? (
        <BeautyConsultation customerPhone={customerPhone} />
      ) : (
        <SectionSkeleton wrapperClassName="home-newsletter" height="20rem" />
      )}
      {sectionsReady >= 3 ? (
        <HomeFooter customerPhone={customerPhone} />
      ) : (
        <SectionSkeleton wrapperClassName="home-footer" height="22rem" />
      )}
    </>
  )
}
