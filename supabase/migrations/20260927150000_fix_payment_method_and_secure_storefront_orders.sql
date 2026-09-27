-- Migration: fix_payment_method_and_secure_storefront_orders
-- Applied to MelanoStore (qioljhccneuoeuygtaxo) on 2026-09-27.
-- Fixes: "Could not find the 'payment_method' column of 'orders'" (checkout broken).
--
-- SAFETY: ADD COLUMN is non-breaking. Existing rows are backfilled from the legacy
-- "طريقة الدفع: ..." string the old build embedded in shipping_address.
-- Verified: 3 orders before == 3 orders after, zero rows changed apart from the new column.

alter table public.orders
  add column if not exists payment_method text;

alter table public.orders
  drop constraint if exists orders_payment_method_check;
alter table public.orders
  add constraint orders_payment_method_check
  check (payment_method in ('cash','wallet'));

update public.orders
set payment_method = case
    when shipping_address like '%طريقة الدفع: كاش%'
      or shipping_address like '%طريقة الدفع:%كاش%'
      or shipping_address like '%عند الاستلام%'
    then 'cash'
    when shipping_address like '%طريقة الدفع:%'
    then 'wallet'
    else 'cash'
  end
where payment_method is null;

alter table public.orders
  alter column payment_method set default 'cash',
  alter column payment_method set not null;

-- "طريقة الدفع: " stays inside shipping_address on purpose:
-- orderFinancialsService.js still parses it; removing it would break totals.
