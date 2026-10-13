-- Migration: lock_notifications_rls
-- Target: MelanoStore (qioljhccneuoeuygtaxo)
--
-- Why: `notifications` was fully open to the public anon key. All four
-- operations carried a permissive `TO public` policy with `with_check = true`:
--
--   "Allow select for all"  | SELECT | public | PERMISSIVE | true
--   "Allow update for all"  | UPDATE | public | PERMISSIVE | true
--   "Allow insert for all"  | INSERT | public | PERMISSIVE |     | true
--   "Allow delete for all"  | DELETE | public | PERMISSIVE | true
--
-- Anyone with the publishable key (it ships in the client bundle) could read
-- every admin notification, forge rows, mark them read, and delete them. The
-- rows carry customer/order activity (`activity_id`, `title`, `desc_content`),
-- so this was a data-exposure bug, not only an integrity one.
--
-- Who actually touches this table (verified against src/, not assumed):
--   SELECT — src/features/admin/notifications/services/notificationService.js:3
--            fetchNotifications(), called once from AdminRealtimeContext.jsx:199
--            inside AdminRealtimeProvider, which is mounted only by
--            src/app/routes/guards/AdminRoute.jsx:24 after isAdminUser().
--            There is no storefront/customer reader anywhere in src/.
--   UPDATE — notificationService.js:13 markAsRead() and :21 markAllAsRead(),
--            both `.update({ is_read: true })` and both called only from the
--            admin context (AdminRealtimeContext.jsx:94/107).
--   INSERT — none. No `.insert(` on this table exists in src/; the only three
--            queries against it are the SELECT and the two UPDATEs. Rows are
--            produced outside the client (a database trigger or a privileged
--            writer), so the client does not need INSERT at all.
--   DELETE — none in src/. The realtime channel does handle DELETE events
--            (AdminRealtimeContext.jsx:239) but only as a *reaction* to a row
--            disappearing; nothing in the UI deletes.
--
-- The table has NO ownership column: activity_id, title, desc_content, type,
-- is_read, created_at. There is no user_id, so a per-customer read policy is
-- not expressible without a schema change. Admin-only SELECT is therefore the
-- only correct scoping today, and it matches the only consumer in the app.
--
-- Insert/notification production is left intact. Whoever creates rows does so
-- as a privileged writer: a SECURITY DEFINER function or a trigger owned by
-- the table owner runs as that owner, and table owners bypass RLS by default
-- (same reasoning as 20261008130000_lock_orders_insert_rls.sql). The
-- admin INSERT policy below covers an admin-authored row. Revoking the table
-- privilege from anon/authenticated does not affect the owner.

-- 1) RLS must actually be on for any of the policies to matter.
--    Enable is idempotent and non-destructive; it only starts enforcing rows
--    that are already filtered by the policies in step 3.
alter table public.notifications enable row level security;

-- 2) Drop the permissive public policies.
--    `if exists` keeps this re-runnable: they are already gone on any database
--    where this was applied once. RLS policies are additive, so these four
--    permissive policies would otherwise satisfy every request regardless of
--    anything added afterwards — they are the actual bypass, not the grants.
drop policy if exists "Allow select for all" on public.notifications;
drop policy if exists "Allow update for all" on public.notifications;
drop policy if exists "Allow insert for all" on public.notifications;
drop policy if exists "Allow delete for all" on public.notifications;

-- 3) Admin-scoped replacements, using the same predicate as the rest of the
--    admin surface: (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'.
--    App-side counterpart: src/features/auth/services/authService.js:49.
--    Deliberately one narrow policy per operation rather than a single ALL
--    policy, so the UPDATE restriction in section 4 is expressible.

-- 3a) SELECT — admins only. The admin dashboard feed, the activity drawer and
--     the realtime initial load all run as an authenticated admin session.
create policy "Admins can read notifications"
  on public.notifications
  for select
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- 3b) INSERT — admins only. Nothing in src/ inserts here, so no client
--     privilege is needed at all; this exists so an admin-side write (or a
--     future admin tool) is not blocked by the revocation in section 5.
create policy "Admins can insert notifications"
  on public.notifications
  for insert
  to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- 3c) DELETE — admins only, and currently unused by the client.
create policy "Admins can delete notifications"
  on public.notifications
  for delete
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- 4) UPDATE — admins only, and pinned to `is_read = true`.
--    Both client writes set exactly `is_read: true` and nothing else
--    (notificationService.js:16 and :25), so the only value an admin update
--    ever produces is a read notification. `with check (is_read = true)`
--    encodes that: an admin session can mark rows read and nothing else — it
--    cannot rewrite `title` / `desc_content` / `type` / `activity_id` to forge
--    or tamper with activity history through an UPDATE.
--    `using` stays role-only, not `is_read = false`, because re-running
--    markAllAsRead on an already-read row must remain a no-op success rather
--    than an error (the UI sends whatever ids it currently holds).
create policy "Admins can mark notifications as read"
  on public.notifications
  for update
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
    and is_read = true
  );

-- 5) Defence in depth: table-level privileges.
--    RLS policies are additive, so a future permissive policy (or a trigger
--    that assumes one) would silently re-open this table to the anon key. With
--    no privilege, no policy is ever evaluated. Mirrors the reasoning in
--    20261008130000_lock_orders_insert_rls.sql.
--
--    anon loses everything: there is no anonymous reader, writer or deleter.
revoke select, insert, update, delete on table public.notifications from anon;
revoke insert, delete on table public.notifications from authenticated;
grant select, update on table public.notifications to authenticated;

--    authenticated keeps only SELECT + UPDATE because those are the two
--    operations the admin UI performs. INSERT and DELETE are not granted, so
--    even with `to public` in force those operations fail on privilege rather
--    than on policy.
--
--    Realtime is unaffected: `postgres_changes` on public.notifications
--    (notificationRealtimeService.js:12) is authorized by the subscribing
--    role's SELECT policy, and the only subscriber is the admin provider
--    behind AdminRoute. Rows are still delivered to admins after the change.
--
--    Not touched: orders, order_items, settings, and every other table.