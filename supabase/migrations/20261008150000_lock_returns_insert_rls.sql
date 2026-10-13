-- Migration: lock_returns_insert_rls
-- Target: MelanoStore (qioljhccneuoeuygtaxo)
--
-- Why: order_returns and order_return_items still had the same open INSERT door
-- that was closed on orders in 20261008130000_lock_orders_insert_rls.sql.
-- `Anyone can insert returns` (INSERT, permissive, with_check = true) and
-- `Anyone can insert return items` (same shape) let ANY client holding the
-- public anon key write straight into both tables. On order_returns that meant
-- a forged row with an arbitrary `order_id`, an arbitrary `customer_id`
-- (someone else's account, or none at all) and an arbitrary `refund_amount`.
-- On order_return_items it meant forged line rows pointing at somebody else's
-- order. A return request is a financial claim a human admin is expected to
-- review and act on, so a fabricated one is not a cosmetic problem — it is
-- forged money in the queue.
--
-- Unlike orders, there is no SECURITY DEFINER RPC for returns yet, so there is
-- no "cheaper path already exists" argument to make: the permissive policy is
-- the only write path, and it is wide open. Before narrowing it, the actual
-- return-request flow was searched for in src/ and there is none:
--   - `grep -ri "order_return" src/`      -> no matches
--   - `grep -ri "order_return" .`         -> no matches anywhere in the repo
--   - `git log --all -S "order_return"`   -> no matches in history, single branch
--   - the only "return" text in src/ is src/features/storefront/pages/TermsPage.jsx
--     (lines 54-63, the static Arabic returns/exchange policy) plus JSDoc
--     `@returns` tags; the Design/ HTML mockups link "الشحن والإرجاع" and
--     "المرتجعات" to href="#" placeholders.
-- Nothing reads, writes or administers either table. So tightening the INSERT
-- policies cannot regress a legitimate feature: there is no feature to regress.
-- The two replacement policies below are therefore the contract a future
-- return flow must be written against, and they are deliberately narrow.
--
-- The SELECT policies are already correct and are NOT touched here:
-- `Users can view their own returns` and `Users can view their own return items`
-- (the latter already resolves ownership through an EXISTS subquery) plus the
-- admin ALL policies.
--
-- 1) Drop the permissive INSERT policies.
-- `if exists` keeps this migration re-runnable: they are already gone on any
-- database where this has been applied once.
drop policy if exists "Anyone can insert returns" on public.order_returns;
drop policy if exists "Anyone can insert return items" on public.order_return_items;

-- 2) A customer-filed return may only be filed against the caller's own account.
-- customer_id is the real ownership column and auth.uid() is the only trustworthy
-- source of "who is asking" — a client-supplied id is exactly the value the
-- attacker controls, so the check has to be `auth.uid() = customer_id` rather
-- than any comparison against the payload. If a future flow passes an id that
-- is not the caller's own, the insert fails, which is the correct outcome.
create policy "Users can request their own returns"
on public.order_returns
for insert
with check (
  auth.uid() = customer_id
  -- refund_amount is an admin-decided payout figure, not something the claimant
  -- states. Nothing in src/ ever sets it (no code reads or writes either return
  -- table at all), so requiring it to be absent at insert removes the forged-
  -- amount vector outright instead of merely bounding it — a `>= 0` check would
  -- still happily accept 999999. Admins are unaffected: RLS permissive policies
  -- are OR'd, so `Admins can manage returns` (ALL, app_metadata role = admin)
  -- independently permits an admin insert that does carry a refund_amount.
  -- A future "amount the customer asked for" must be a separate column, never a
  -- reuse of refund_amount.
  and refund_amount is null
);

-- 3) A return line may only be attached to the caller's own return, against the
-- caller's own order.
-- One EXISTS, two owner predicates. The chain is walked through
-- `order_item_id`, which is unambiguous (it names an
-- order_items row) and is the only reference on this table whose target is not
-- in doubt:
--   order_return_items.order_item_id -> order_items.id -> order_items.order_id
--   -> order_returns.order_id -> orders.customer_id
-- Every column in that chain is confirmed to exist by this repo (order_items.
-- order_id is written by place_storefront_order, see 20261008120000 /
-- 20261008120030; order_returns.order_id and .customer_id are the documented
-- ownership columns; orders.customer_id is in dataBase Tabels/orders.md).
--
-- BOTH owner checks are kept, not one:
--   a) `o.customer_id = auth.uid()` — the order behind the returned line belongs
--      to the caller. This is the check that actually stops cross-order forgery.
--   b) `r.customer_id = auth.uid()` — a return filed against that order is the
--      caller's own, so lines cannot be attached to a third party's return
--      request on the same order.
create policy "Users can add items to their own returns"
on public.order_return_items
for insert
with check (
  exists (
    select 1
    from public.order_items oi
    join public.order_returns r on r.order_id = oi.order_id
    join public.orders o        on o.id = oi.order_id
    where oi.id = order_return_items.order_item_id
      and o.customer_id = auth.uid()
      and r.customer_id = auth.uid()
  )
);

-- 4) Defence in depth: remove table-level INSERT privilege from the client
-- roles. This is the real enforcement. RLS policies are additive and permissive
-- policies are OR'd, so a policy alone is only as strong as the widest policy
-- on the table; without the revoke, re-adding any permissive INSERT policy later
-- silently reopens the hole even though these policies are still in place.
--
-- Only `anon` and `authenticated` are revoked. Admins write through
-- `authenticated`, so note the consequence plainly: with the revoke in place the
-- replacement policies above are the contract, not an open door — a storefront
-- return flow must go through a SECURITY DEFINER RPC (owner role, which bypasses
-- RLS and keeps its own INSERT grant) exactly like place_storefront_order in
-- 20260927150100_place_storefront_order_secure_rpc.sql. Nothing today needs
-- either, because nothing today writes to these tables.
-- The owner role is never revoked from: doing so would break any SECURITY DEFINER
-- function that writes these tables.
revoke insert on table public.order_returns from anon;
revoke insert on table public.order_returns from authenticated;
revoke insert on table public.order_return_items from anon;
revoke insert on table public.order_return_items from authenticated;

-- Known gap, not fixed here because it is a design decision, not an RLS one:
-- orders.customer_id is nullable (guest orders — createStorefrontOrder sends
-- `p_customer_id: customerId || null`, and place_storefront_order only raises
-- CUSTOMER_MISMATCH when auth.uid() is not null). A return filed against a guest
-- order can never satisfy `auth.uid() = customer_id` or the EXISTS above,
-- because the order has no owner to compare against, so returns on guest orders
-- are unsupported until someone decides how a guest proves the order is theirs
-- (order_number + phone match inside an RPC, claim-to-account conversion, or an
-- explicit admin-only path). Nothing in src/ files returns, so this is not a
-- regression, but it must be settled before a guest return flow is built.