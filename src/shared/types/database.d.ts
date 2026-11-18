/**
 * Melano shared Supabase row typedefs (hand-maintained, gradual typing).
 *
 * Column shapes mirror `dataBase Tabels/*.md`. They exist so JSDoc in
 * `src/services/` can reference real row shapes and editors get
 * completions via `jsconfig.json` (`checkJs: true`, non-strict).
 * Policy is gradual: new/edited service code should carry JSDoc types,
 * legacy files may opt out per-file with `// @ts-nocheck`.
 *
 * Regenerating authoritative types with the Supabase CLI:
 *   1. `npm i -g supabase`
 *   2. `supabase login`
 *   3. From the repo root:
 *      `supabase gen types typescript --project-id <PROJECT_REF> --schema public > src/types/database.generated.ts`
 *      (find <PROJECT_REF> in the Supabase Dashboard project settings)
 *   4. Compare the generated `Tables<>` rows with the interfaces below and
 *      align any drift (new columns, renamed statuses).
 *
 * In JSDoc, reference these as e.g.:
 *   `@param {import('./database.js').CartRow} row`
 * (from `src/services/`; adjust the relative path per file).
 *
 * Split per table under `./database/` to stay within the 80-line budget; this
 * file remains the stable entry point every JSDoc import resolves to.
 *
 * @module types/database
 */
export type { OrderStatus, PaymentMethod } from './database/orderStatus.js'
export type { ProductRow } from './database/productRow.js'
export type { CartRow } from './database/cartRow.js'
export type { OrderItemRow } from './database/orderItemRow.js'
export type { CustomerRow } from './database/customerRow.js'
export type { OrderRow } from './database/orderRow.js'
export type { PlaceStorefrontOrderArgs } from './database/placeStorefrontOrderArgs.js'
