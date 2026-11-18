/* Branded shimmer placeholder for one deferred section (see
   useDeferredSections). `wrapperClassName` is
   the real section's class so spacing, borders and content-visibility match;
   `height` approximates the section to keep the pop-in small. */
export function SectionSkeleton({ wrapperClassName, height }) {
  return (
    <section className={wrapperClassName} aria-hidden="true">
      <div className="home-skeleton" style={{ height }} />
    </section>
  )
}
