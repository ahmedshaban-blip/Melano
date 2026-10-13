-- Migration: secure_backup_tables_rls
-- Target: MelanoStore (qioljhccneuoeuygtaxo)
--
-- Why: orders_backup_20260927 and order_items_backup_20260927 are pre-migration
-- snapshots of the order tables, and Row Level Security was NOT enabled on
-- either of them. Confirmed in the Supabase Dashboard (Database → Policies),
-- where both tables render a "Disable RLS" button rather than "Enable RLS" —
-- that button label is the tell: the table is currently unprotected.
--
-- This matters more than it looks. Every other policy dropped in this batch was
-- written `TO authenticated` or scoped by a customer_id predicate, but on a
-- table with RLS off, no policy is evaluated at all: the only thing standing
-- between the public anon key and the data is the absence of a policy, which is
-- not a control. And these are the two tables with the highest PII density in
-- the schema — customers' names, emails, phone numbers and shipping addresses,
-- frozen alongside the orders they placed.
--
-- Both tables already carry an admin-scoped read policy:
--   "Admins can read orders backup"     | SELECT | authenticated | app_metadata role = admin
--   "Admins can read order items backup" | SELECT | authenticated | app_metadata role = admin
-- So enabling RLS is sufficient on its own: the existing policy becomes
-- enforced for the first time, which is exactly the intended behaviour. It is
-- recreated below anyway so this migration is self-contained and produces the
-- same end state even if the live table's policies ever drift from the recorded
-- schema.
--
-- Nothing in the application reads these tables. A repo-wide search for
-- "backup" across src/, e2e/ and scripts/ returns zero references — they exist
-- purely as a rollback archive, reachable only from the SQL editor or a future
-- admin-only tool. So enabling RLS cannot regress a feature: there is no code
-- path to break. That is also why no SELECT policy is added for `anon` or for
-- customers — a backup table has no per-customer scope to offer.

-- 1) Turn RLS on. This is the actual fix: with RLS disabled, policies are
--    parsed but never evaluated, so "Admins can read orders backup" was
--    documentation rather than enforcement.
--    Idempotent and non-destructive — it starts filtering rows that the
--    policies in step 2 already describe.
alter table public.orders_backup_20260927 enable row level security;
alter table public.order_items_backup_20260927 enable row level security;

-- 2) Recreate the admin-only read policy, using the same predicate as the rest
--    of the admin surface (src/features/auth/services/authService.js:49 reads
--    app_metadata.role). `drop ... if exists` first so this is re-runnable and
--    so the end state does not depend on what is live right now.
drop policy if exists "Admins can read orders backup" on public.orders_backup_20260927;
create policy "Admins can read orders backup"
  on public.orders_backup_20260927
  for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can read order items backup" on public.order_items_backup_20260927;
create policy "Admins can read order items backup"
  on public.order_items_backup_20260927
  for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- 3) Defence in depth: remove table-level read privilege from the anon role.
--    RLS policies are additive, so if a permissive `TO public` policy were ever
--    added later, the anon key would read straight through regardless of the
--    admin predicate above. With no privilege, no policy is evaluated. Same
--    reasoning as 20261008130000_lock_orders_insert_rls.sql.
revoke select on table public.orders_backup_20260927 from anon;
revoke select on table public.order_items_backup_20260927 from anon;

--    No INSERT/UPDATE/DELETE policies exist on either table, so once RLS is on
--    those operations are denied to every non-owner role. Combined with the
--    absent grants, the archive is read-only even for authenticated
--    non-admins, which is the intent: a rollback archive should not be mutable
--    from the application. The owner role is untouched, so the SQL editor and
--    `pg_dump` still work for anyone who genuinely needs the data.

-- Not touched: orders, order_items, notifications, settings, order_returns,
-- order_return_items, products, customers, and every other table.