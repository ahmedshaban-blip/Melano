# Project Debug Rules (Non-Obvious Only)

- There is no configured test runner; debugging validation is currently limited to `npm run lint`, `npm run build`, and manual Vite preview/dev checks.
- If CSS behaves unexpectedly, inspect native nested CSS support first because the project uses nested selectors in `.css` files without Sass/PostCSS config files.
- React Compiler is added through Rolldown Babel in Vite; if builds fail around component purity/hooks, check compiler compatibility before removing the plugin.
