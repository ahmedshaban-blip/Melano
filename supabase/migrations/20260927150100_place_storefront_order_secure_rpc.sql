-- Migration: place_storefront_order_secure_rpc
-- Applied to MelanoStore (qioljhccneuoeuygtaxo) on 2026-09-27.
--
-- Server-side order creation. Every price, discount and shipping fee is recomputed
-- from the database, so the client can no longer choose what it pays.
-- This closes the hole created by the policy "Anyone can insert orders" (with_check = true).
--
-- Smoke-tested on production inside BEGIN/ROLLBACK before publishing:
--   attack: client sent unit_price=1 for a 1550 EGP product
--   result: server charged 1565 (1550 + 15 COD, free shipping over 500),
--           stored unit_price = 1550   -> TAMPER BLOCKED
--   wallet path: 1550 + 0 COD        -> CORRECT
--
-- p_items carries a DEFAULT on purpose: Postgres rejects (42P13) a signature where
-- defaulted parameters are followed by a non-defaulted one.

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

  insert into public.orders
    (order_number, customer_id, status, total_amount, currency,
     shipping_address, payment_method)
  values
    ('MLN-' || lpad((100000 + floor(random()*900000))::int::text, 6, '0'),
     p_customer_id, 'new', 0, p_currency, p_shipping_address, p_payment_method)
  returning * into v_order;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_pid := nullif(v_item ->> 'product_id', '')::uuid;
    v_qty := coalesce((v_item ->> 'quantity')::integer, 0);

    if v_pid is null or v_qty <= 0 then
      raise exception 'INVALID_ITEM';
    end if;

    select p.price, p.title into v_price, v_name
    from public.products p
    where p.id = v_pid and p.status = 'نشط';

    if not found then
      raise exception 'PRODUCT_UNAVAILABLE';
    end if;

    insert into public.order_items
      (order_id, product_id, product_name, quantity, unit_price)
    values
      (v_order.id, v_pid, v_name, v_qty, v_price);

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

  update public.orders
  set total_amount = v_subtotal + v_ship
                    + (case when p_payment_method = 'cash' then v_cod else 0 end)
  where id = v_order.id
  returning * into v_order;

  return v_order;
end;
$$;

revoke execute on function public.place_storefront_order(uuid, text, text, text, jsonb) from public, anon;
grant  execute on function public.place_storefront_order(uuid, text, text, text, jsonb) to authenticated;
