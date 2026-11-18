---
paths:
  - "src/**/*.jsx"
  - "src/**/*.js"
---

# React Compiler Rules

## Conventions
- React Compiler is always on (`vite.config.js` → `@rolldown/plugin-babel` + `reactCompilerPreset()`), with `<StrictMode>` in `src/main.jsx`. Assume automatic memoization.
- A component that wraps a library owning its own render scheduling must opt out with `'use no memo'` as the first statement.

## Patterns
- Preferred: `'use no memo'` + a one-line comment naming the library and why (e.g. TanStack Virtual drives its own re-renders).
  - `src/features/catalog/components/VirtualizedProductGrid.jsx`
  - `src/features/admin/search-insights/components/SearchInsightsVirtualTable.jsx`
- Anti-pattern: deleting or "tidying away" a `'use no memo'` directive or its `react-hooks/incompatible-library` comment. That resurrects the empty-grid bug (L1).
- Anti-pattern: relying on a test that mocks the library — a mock hides exactly this class of bug (L2).

## Commands
- Verify: `npx vitest run` — at least one test must render the real library instance.

See `memory-bank/lessons.md` L1–L2.
