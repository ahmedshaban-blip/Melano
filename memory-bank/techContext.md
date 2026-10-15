# Tech Context — Melano

## Stack
- Frontend: React 19.2.6, react-dom, react-router-dom 7.18.0, framer-motion 12.43.0
- Build: Vite 8.0.12, @vitejs/plugin-react 6.0.1, @rolldown/plugin-babel + babel-plugin-react-compiler 1.0.0
- Backend: @supabase/supabase-js 2.108.2, supabase CLI 2.120.0 (Postgres + Auth + Realtime)
- Spreadsheet: xlsx 0.18.5 (lazy-imported; never in eager vendor chunk)
- Quality: eslint 10.3.0 + react-hooks + react-refresh, prettier 3.9.9, lint-staged
- Test: vitest 4.1.9 + jsdom 29.1.1 + Testing Library; Playwright 1.61.1 e2e
- Deploy: Vercel (`vercel.json`), auto on `main`

## Commands
- `npm run dev` | `npm run build` (vite build + `scripts/generate-sitemap.js`) | `npm run preview`
- `npm run lint` | `npm run test` (vitest run, mock Supabase env in `vite.config.js`) | `npm run test:e2e`

## Runtime / env
- Node 20+. Env: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` via `.env` (see `.env.example`); never hardcode.
- Test env mocks Supabase URL/key in `vite.config.js` (`test.env`).

## Constraints
- ESLint flat config targets `**/*.{js,jsx}`; CSS/MD/design docs need manual consistency.
- `chunkSizeWarningLimit: 600`; manualChunks only framer-motion + react-vendor (keep xlsx lazy, supabase eager small).
