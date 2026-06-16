# Project Coding Rules (Non-Obvious Only)

- Keep React Compiler enabled in `vite.config.js`; avoid patterns that violate compiler assumptions or `react-hooks` lint rules.
- Plain CSS files already use nested selectors (`&`, nested media blocks); do not flatten only some files unless intentionally changing the CSS style.
- Use `Design/milano_luxury_cosmetics/DESIGN.md` as the canonical theme source before editing storefront/admin UI colors, typography, spacing, or component states.
- Generated `Design/*/code.html` files are references, not the running app; port designs into `src/` rather than editing those HTML snapshots.
