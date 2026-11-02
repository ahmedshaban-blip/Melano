# Evidence — product images no longer appear (round 3)

The user reports product images no longer show. Two independent surfaces were checked live on
the dev server (`http://localhost:5173`):

## Surface 1 — home page product sections: images DO load
- 8 product `<img>` in the DOM, all `src="https://wsrv.nl/?url=..."`.
- All start `loading="lazy"`, `complete=false`, `naturalWidth=0` while off-screen (expected).
- After scrolling to them: **loaded 7/8, errored 0** — they load correctly.
- `wsrv.nl` proxy returns HTTP 200 image/webp from the server, so the proxy is up.
=> The home page is fine; images are lazy and load on approach.

## Surface 2 — `/collection` (and search results): the virtualized grid renders NOTHING
- `[data-testid="virtual-product-grid"]` exists, `getTotalSize()` height = **4080px**
  (so data is present: ~8 rows × ~500px), but:
  - `grid.children.length === 0`
  - `.virtual-product-row` count = **0**
  - `.product-card` count = **0**
  - a `.product-card__spinner` is present
- Scrolling the page (scrollY 0 → 333) still renders **0** rows.
- No console errors (only the React DevTools info + a react-router HydrateFallback warning).
- No ancestor of the grid has `overflow: auto|scroll|hidden`; `document.scrollingElement` is
  `documentElement`; `scrollHeight` 5111; window is the scroller.

Conclusion: `useWindowVirtualizer().getVirtualItems()` returns an EMPTY array even though
`count ≈ 8` and the total size is computed. The spacer height is right, the rows are never
mounted, so no `ProductCard` and no product image is ever rendered on `/collection`.

## Relevant files (all newly added in commit 4e6d516 "enhance performance 2")
- `src/features/catalog/components/VirtualizedProductGrid.jsx`
  - `useWindowVirtualizer({ count: rowCount, estimateSize, overscan, scrollMargin, getItemKey })`
  - rows positioned with `transform: translateY(${virtualRow.start - scrollMargin}px)`
  - `getItemKey: (index) => rows[index]?.[0]?.id || index`
  - `scrollMargin` from `useElementDocumentOffset(gridElement)`
- `src/shared/hooks/useVirtualGridMetrics.js`
  - `useElementDocumentOffset` = `useSyncExternalStore(...)` returning
    `element.getBoundingClientRect().top + window.scrollY` (0 until `element` is set)
- `src/features/catalog/pages/CollectionPage.jsx` (mounts the grid when `filteredProducts.length > 0`)

## Environment
- React **19** with **React Compiler** enabled (`vite.config.js` uses `@rolldown/plugin-babel`
  + `reactCompilerPreset()`), and `<StrictMode>` in `src/main.jsx`.
- `@tanstack/react-virtual` **3.14.25** (newly added).

## Prime suspects
1. **React Compiler** memoising `useWindowVirtualizer`'s returned object / the `useMemo`d `rows`,
   so the virtualizer's internal subscription never re-renders (known friction between React
   Compiler and virtualizer libraries that mutate internal refs and force re-render).
2. `<StrictMode>` double-invoke interacting with the virtualizer's measure lifecycle.
3. `scrollMargin` captured before layout (0), making the visible range miss the rows.

## Constraint
"Images no longer appear" must be fixed without regressing performance; the human's earlier
requirement is that the storefront stay smooth on mobile. The virtualization was added for that
reason, so the fix should keep windowing working if at all possible, or replace it with a correct
approach.
