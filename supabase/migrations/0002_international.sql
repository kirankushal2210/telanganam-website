-- Orders from outside India (see src/lib/international.ts).
--
-- 0001 only allowed Indian mobile numbers, 6-digit PIN codes and the two
-- Indian delivery zones. Overseas orders carry a phone with its country
-- code ("+971501234567"), a postcode or ZIP, the zone "international" and
-- the ISO country code. Safe to run whether or not 0001 was applied before
-- this file existed: it replaces the checks by name.

alter table public.orders add column if not exists country text;

alter table public.orders drop constraint if exists orders_phone_check;
alter table public.orders add constraint orders_phone_check
  check (phone ~ '^[6-9][0-9]{9}$' or phone ~ '^\+[1-9][0-9]{6,14}$');

alter table public.orders drop constraint if exists orders_pincode_check;
alter table public.orders add constraint orders_pincode_check
  check (pincode ~ '^[1-9][0-9]{5}$' or pincode ~ '^[A-Za-z0-9][A-Za-z0-9 -]{2,9}$');

alter table public.orders drop constraint if exists orders_zone_check;
alter table public.orders add constraint orders_zone_check
  check (zone in ('hyderabad', 'india', 'international'));

-- An overseas order always names its country; an Indian one never does
alter table public.orders drop constraint if exists orders_country_check;
alter table public.orders add constraint orders_country_check
  check (
    (zone = 'international' and country ~ '^[A-Z]{2}$' and country <> 'IN')
    or (zone <> 'international' and country is null)
  );

-- place_order(): save the country too
create or replace function public.place_order(p_order jsonb, p_items jsonb, p_min_days_left integer default 30)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  existing text;
  item jsonb;
  need integer;
  b record;
  take integer;
  picked jsonb;
  is_food boolean;
begin
  if p_order->>'checkout_key' is not null then
    select number into existing from orders where checkout_key = p_order->>'checkout_key';
    if existing is not null then
      return existing;
    end if;
  end if;

  insert into orders (
    number, name, phone, email, address, city, state, pincode, zone, country, marketing_opt_in, gift_note,
    subtotal, coupon_code, discount, shipping, total, tax, price_check, checkout_key
  ) values (
    p_order->>'number', p_order->>'name', p_order->>'phone', coalesce(p_order->>'email', ''),
    p_order->>'address', p_order->>'city', coalesce(p_order->>'state', ''), p_order->>'pincode',
    p_order->>'zone', nullif(p_order->>'country', ''), coalesce((p_order->>'marketing_opt_in')::boolean, false), coalesce(p_order->>'gift_note', ''),
    (p_order->>'subtotal')::numeric, nullif(p_order->>'coupon_code', ''), coalesce((p_order->>'discount')::numeric, 0),
    coalesce((p_order->>'shipping')::numeric, 0), (p_order->>'total')::numeric, p_order->'tax', p_order->'price_check',
    p_order->>'checkout_key'
  );

  for item in select * from jsonb_array_elements(p_items) loop
    need := (item->>'qty')::integer;
    is_food := coalesce((item->>'is_food')::boolean, false);
    picked := '[]'::jsonb;
    if is_food then
      for b in
        select id, code, best_before, qty from batches
        where variant_id = item->>'variant_id' and qty > 0
          and best_before >= (now() at time zone 'Asia/Kolkata')::date + coalesce((item->>'min_days_left')::integer, p_min_days_left)
        order by best_before, made_on
        for update
      loop
        exit when need <= 0;
        take := least(need, b.qty);
        update batches set qty = qty - take where id = b.id;
        picked := picked || jsonb_build_object('code', b.code, 'qty', take, 'bestBefore', b.best_before);
        need := need - take;
      end loop;
      if need > 0 then
        raise exception 'OUT_OF_STOCK:%', item->>'variant_id';
      end if;
    else
      update stock set qty = qty - need, updated_at = now()
        where variant_id = item->>'variant_id' and qty >= need;
      if not found then
        raise exception 'OUT_OF_STOCK:%', item->>'variant_id';
      end if;
    end if;

    insert into order_items (order_number, product_id, variant_id, name, variant_label, sku, hsn, gst_rate, qty, unit_price, batches, tax)
    values (
      p_order->>'number', item->>'product_id', item->>'variant_id', item->>'name', coalesce(item->>'variant_label', ''),
      coalesce(item->>'sku', ''), coalesce(item->>'hsn', ''), coalesce((item->>'gst_rate')::numeric, 0),
      (item->>'qty')::integer, (item->>'unit_price')::numeric, picked, item->'tax'
    );
  end loop;

  if nullif(p_order->>'coupon_code', '') is not null then
    update coupons set used = used + 1
      where code = p_order->>'coupon_code' and active
        and (usage_limit is null or used < usage_limit);
    if not found then
      raise exception 'COUPON_USED_UP:%', p_order->>'coupon_code';
    end if;
  end if;

  insert into order_events (order_number, text, by) values (p_order->>'number', 'Order placed, awaiting payment', 'customer');
  return p_order->>'number';
end;
$$;

revoke all on function public.place_order(jsonb, jsonb, integer) from public, anon, authenticated;
