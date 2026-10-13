-- Migration: snapshot_order_item_images
-- Target: MelanoStore (qioljhccneuoeuygtaxo)
--
-- Why: order_items.image_url has always been NULL. place_storefront_order
-- inserted (order_id, product_id, product_name, quantity, unit_price) and never
-- the image, so every consumer that reads the snapshot — the storefront order
-- tracker, the admin order drawer/details modal, and the analytics "best
-- sellers" table — rendered the unavailable-product placeholder.
--
-- Two halves, because the column is only half the story:
--   1. Recreate the RPC so new orders store the image at purchase time.
--   2. Backfill existing rows from products so history is covered too.
--
-- This only writes what the catalogue already serves publicly, so it grants no
-- new read access. The RPC stays security definer / set search_path = public and
-- keeps the same signature, defaults and grants, so checkout pricing is
-- untouched: unit_price, shipping and COD are still recomputed server-side.
--
-- Note the 1-based array index: JS `image_urls[0]` is Postgres `image_urls[1]`.
-- A product with an empty image_urls yields NULL here, which the client then
-- falls back to the placeholder for.

-- 1) New orders keep the image they were bought with.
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

-- 2) Backfill history.
-- `array_length > 0` guarantees image_urls[1] exists (it returns NULL for an
-- empty array, which would make the predicate NULL and skip the row).
-- Lines whose product was deleted keep a NULL product_id and stay untouched;
-- the client falls back to the placeholder for those, exactly as before.
update public.order_items oi
set image_url = p.image_urls[1]
from public.products p
where p.id = oi.product_id
  and (oi.image_url is null or oi.image_url = '')
  and p.image_urls is not null
  and array_length(p.image_urls, 1) > 0;