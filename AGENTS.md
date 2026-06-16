# AGENTS.md

This file provides guidance to agents when working with code in this repository.

- This is a minimal React 19 + Vite 8 app with npm lockfile; available scripts are `npm run dev`, `npm run build`, `npm run lint`, and `npm run preview`.
- No test runner or single-test command is configured yet; add one before claiming tests were run.
- Vite uses React Compiler via `@rolldown/plugin-babel` and `reactCompilerPreset()` in `vite.config.js`; keep components compatible with compiler/lint rules.
- ESLint is flat config and only targets `**/*.{js,jsx}`; non-JS assets/design docs are not linted.
- Current app is still Vite template scaffolding: `src/main.jsx` mounts `src/App.jsx`, which imports `src/App.css`; expect substantial replacement work for production features.
- CSS currently relies on native nested selectors inside plain `.css` files; preserve nested-CSS syntax or verify Vite CSS processing if refactoring.
- Primary product/design source is `Design/milano_luxury_cosmetics/DESIGN.md`; generated HTML/screenshots under `Design/*/` are page references for the cosmetics storefront/admin flows.
- Brand system is "Modern Italian Opulence": Playfair Display headings, Inter body text, metallic gold `#735c00`/`#d4af37`, soft beige surfaces, 8px spacing baseline, 1280px desktop container, 20px mobile margins.
- Keep UI vocabulary aligned with the provided flows: home, collection, product details, cart, wishlist, login/sign-up, account, shipping/payment, and admin product/inventory dashboard.
