-- Migration: lock_orders_insert_rls
-- Target: MelanoStore (qioljhccneuoeuygtaxo)
--
-- Why: the INSERT side of checkout was secured, but the bypass was left open.
-- `Anyone can insert orders` (INSERT, permissive, with_check = true) and
-- `Anyone can insert order items` (same shape) still let ANY client holding the
-- public anon key write straight into the tables — including arbitrary
-- `total_amount` on orders and `unit_price` on order_items. The RPC added in
-- 20260927150100_place_storefront_order_secure_rpc.sql recomputes every price
-- server-side, but a permissive INSERT policy does not go away because a safer
-- path exists: the client can simply skip the RPC and post its own row. That
-- produces fake orders at any price (and fake order_items that make them look
-- real in the admin list).
--
-- The RPC is the only legitimate order-creation path, and it is
-- `language plpgsql / security definer / set search_path = public`. SECURITY
-- DEFINER executes with the privileges of the function OWNER, and table owners
-- bypass RLS by default, so place_storefront_order already inserts into
-- public.orders and public.order_items without ever needing either policy.
-- Dropping the permissive INSERT policies therefore cannot break checkout: the
-- RPC does not rely on them. `authenticated` keeps EXECUTE on the function
-- (granted in the 20261008120000 snapshot migration), so the checkout path is
-- untouched.
--
-- Read and admin paths are deliberately left alone. Both tables keep their
-- scoped SELECT policies (customer_id = auth.uid() for users, and the EXISTS
-- subquery on orders.customer_id for order_items) plus the admin ALL policy.

-- 1) Drop the permissive INSERT policies.
-- `if exists` keeps this migration re-runnable: the policies are already gone
-- on any database where this was applied once.
drop policy if exists "Anyone can insert orders" on public.orders;
drop policy if exists "Anyone can insert order items" on public.order_items;

-- 2) Defence in depth: remove table-level INSERT privilege from the client
-- roles. RLS policies are additive, so if someone later re-adds a permissive
-- INSERT policy (or adds a BEFORE INSERT trigger that assumes one), the anon
-- role still cannot write: no privilege, no policy evaluated.
--
-- Only `anon` and `authenticated` are revoked. The function owner keeps its
-- INSERT grant, which is what SECURITY DEFINER relies on — revoking from the
-- owner would break place_storefront_order immediately.
revoke insert on table public.orders from anon;
revoke insert on table public.orders from authenticated;
revoke insert on table public.order_items from anon;
revoke insert on table public.order_items from authenticated;

-- Admin-created or admin-edited orders are unaffected: they are covered by
-- `Admins can manage orders` / `Admins can manage order items` (ALL, permissive,
-- app_metadata role = admin), which is a policy on UPDATE/SELECT/DELETE and is
-- not touched here. There is no admin INSERT path today (the admin UI edits
-- status and stock, it does not create orders), and none is intended: an admin
-- placing an order should go through the same priced RPC.