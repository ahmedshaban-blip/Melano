-- Migration: persist_order_financial_breakdown
-- Target: MelanoStore (qioljhccneuoeuygtaxo)
--
-- Why: orders only ever stored total_amount. Every consumer that had to show a
-- financial breakdown (storefront OrderTrackerModal, admin OrderDrawerModal and
-- AdminOrderDetailsModal) reconstructed it client-side in
-- orderFinancialsService.calculateOrderFinancials() by *guessing*: it took
-- subtotal = sum(order_items.quantity * unit_price), computed
-- diff = total_amount - subtotal, and then tried to attribute that single
-- leftover number to shipping vs COD vs discount using whatever the CURRENT
-- settings rows happened to say. Those inferences are wrong whenever the
-- shipping_fee / cod_fee settings changed after an order was placed, and they
-- cannot distinguish "shipping was genuinely 0" from "we have no idea".
--
-- So the breakdown is now recorded where it is actually computed — inside
-- place_storefront_order, which already derives subtotal, shipping and COD from
-- products + settings and is the only writer of storefront orders. Reading the
-- stored values replaces the guesswork entirely for every new order.
--
-- Columns are nullable with NO DEFAULT, deliberately:
--   not null default 0 would make a pre-migration row (whose real breakdown is
--   unknowable) byte-identical to a brand-new order that genuinely had zero
--   shipping and zero COD. The client would then read 0 as a fact it does not
--   have, and the legacy inference fallback would never trigger for old rows.
--   NULL is the clean discriminator: it means "this order predates the columns",
--   so the client runs its legacy inference for those rows only, and any
--   non-NULL value — including 0 — is a recorded fact.
--
-- NO BACKFILL on purpose. Legacy rows stay NULL. Backfilling would require
-- re-deriving shipping/cod from settings that may have changed since those
-- orders were placed, which fabricates numbers that were never charged.
--
-- discount_amount is hardcoded to 0 by the RPC: there is no cart-level or
-- coupon engine anywhere in the client. Checkout's computeCheckoutTotals()
-- returns a literal `discount: 0`, the only "discount" logic in src/ is
-- productDiscountService.js writing products.price / products.original_price
-- (product-level, already baked into the unit prices this RPC reads), and
-- original_price is display-only. Writing 0 records "no order-level discount
-- was applied", which is true, rather than leaving a real value NULL forever.

-- 1) Financial breakdown columns on orders.
--    Nullable, no default — see the reasoning in the header.
alter table public.orders
  add column if not exists subtotal_amount numeric,
  add column if not exists shipping_fee    numeric,
  add column if not exists cod_fee        numeric,
  add column if not exists discount_amount numeric;

-- 2) Same RPC, same signature/defaults/grants, plus the persisted breakdown.
--    Signature, security definer, set search_path = public, all validation
--    (CUSTOMER_MISMATCH / INVALID_PAYMENT_METHOD / EMPTY_ORDER / INVALID_ITEM /
--    PRODUCT_UNAVAILABLE) and the image_url snapshot are unchanged; only the two
--    write statements gain columns.
--
--    The insert still cannot know the real subtotal/shipping/COD — settings are
--    read further down, after the item loop — so it writes 0 placeholders and
--    the single existing final update overwrites them with the real values.
--    One insert, one update: no extra round trips.
create or replace function public.place_storefront_order(
  p_customer_id      uuid,
  p_shipping_address text,
  p_payment_method   text default 'cash',
  p_currency         text default 'EGP',
  p_items            jsonb default '[]'::jsonb
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order    public.orders;
  v_item     jsonb;
  v_pid      uuid;
  v_qty      integer;
  v_name     text;
  v_image    text;
  v_price    numeric;
  v_subtotal numeric := 0;
  v_ship     numeric := 0;
  v_cod      numeric := 0;
  v_free_thr numeric;
  v_free_on  boolean;
begin
  if auth.uid() is not null and p_customer_id is not null
     and p_customer_id <> auth.uid() then
    raise exception 'CUSTOMER_MISMATCH';
  end if;

  if p_payment_method not in ('cash','wallet') then
    raise exception 'INVALID_PAYMENT_METHOD';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'EMPTY_ORDER';
  end if;

  -- 0 placeholders: the real breakdown is only known after the item loop and
  -- the settings read, and is written by the final update below.
  insert into public.orders
    (order_number, customer_id, status, total_amount, subtotal_amount,
     shipping_fee, cod_fee, discount_amount, currency,
     shipping_address, payment_method)
  values
    ('MLN-' || lpad((100000 + floor(random()*900000))::int::text, 6, '0'),
     p_customer_id, 'new', 0, 0, 0, 0, 0, p_currency, p_shipping_address,
     p_payment_method)
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_pid := nullif(v_item ->> 'product_id', '')::uuid;
    v_qty := coalesce((v_item ->> 'quantity')::integer, 0);

    if v_pid is null or v_qty <= 0 then
      raise exception 'INVALID_ITEM';
    end if;

    select p.price, p.title, p.image_urls[1] into v_price, v_name, v_image
    from public.products p
    where p.id = v_pid and p.status = 'نشط';

    if not found then
      raise exception 'PRODUCT_UNAVAILABLE';
    end if;

    insert into public.order_items
      (order_id, product_id, product_name, quantity, unit_price, image_url)
    values
      (v_order.id, v_pid, v_name, v_qty, v_price, v_image);

    v_subtotal := v_subtotal + (v_price * v_qty);
  end loop;

  select value::numeric into v_free_thr
  from public.settings where key = 'free_shipping_threshold';
  select value::boolean  into v_free_on
  from public.settings where key = 'free_shipping_active';
  select value::numeric into v_ship
  from public.settings where key = 'shipping_fee';
  select value::numeric into v_cod
  from public.settings where key = 'cod_fee';

  v_ship := coalesce(v_ship, 0);
  v_cod  := coalesce(v_cod, 0);
  if coalesce(v_free_on, false) and v_subtotal >= coalesce(v_free_thr, 1e12) then
    v_ship := 0;
  end if;

  -- total_amount keeps its exact previous expression; the breakdown columns
  -- mirror the same terms so the row is internally consistent.
  -- discount_amount = 0: no order-level/coupon discount exists (see header).
  update public.orders
  set total_amount = v_subtotal + v_ship
                    + (case when p_payment_method = 'cash' then v_cod else 0 end),
      subtotal_amount = v_subtotal,
      shipping_fee    = v_ship,
      cod_fee         = (case when p_payment_method = 'cash' then v_cod else 0 end),
      discount_amount = 0
  where id = v_order.id
  returning * into v_order;

  return v_order;
end;
$$;

revoke execute on function public.place_storefront_order(uuid, text, text, text, jsonb) from public, anon;
grant  execute on function public.place_storefront_order(uuid, text, text, text, jsonb) to authenticated;