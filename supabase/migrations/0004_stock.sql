-- The shop's real stock: one count for each size, shared by every device
-- (src/lib/stock-server.ts). Run once in Supabase > SQL Editor.
-- It stands alone and is safe to run again: counts already there are kept.

-- A size with no row here has no count yet, and sells without a limit
create table if not exists public.stock (
  variant_id text primary key check (char_length(variant_id) between 1 and 80),
  qty integer not null check (qty >= 0),
  updated_at timestamptz not null default now()
);

-- What each order took, so the same order never takes or gives back twice.
-- 'none': tried, but something was sold out. 'returned': cancelled.
create table if not exists public.stock_orders (
  order_ref text primary key check (char_length(order_ref) between 1 and 160),
  state text not null default 'none' check (state in ('none', 'taken', 'returned')),
  taken jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- No policies, so only the website's server can read or change them
alter table public.stock enable row level security;
alter table public.stock_orders enable row level security;
revoke all on public.stock, public.stock_orders from anon, authenticated;
grant select, insert, update, delete on public.stock, public.stock_orders to service_role;

-- Takes an order's packs: all of them, or none when any size is short.
-- p_items: [{"id": "sakinalu-250g", "qty": 2}, ...]
-- p_again: take them again for a cancelled order that staff bring back
-- Answers {"ok": true} or {"ok": false, "short": [{"id", "left"}]}
create or replace function public.take_stock(p_order text, p_items jsonb, p_again boolean default false)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_state text;
  v_short jsonb;
  v_taken jsonb;
begin
  insert into public.stock_orders (order_ref) values (p_order) on conflict do nothing;
  select o.state into v_state from public.stock_orders o where o.order_ref = p_order for update;
  if v_state = 'taken' or (v_state = 'returned' and not p_again) then
    return jsonb_build_object('ok', true);
  end if;

  -- Hold these counts until the end, always in the same order, so two orders
  -- for the last pack wait for each other and only one gets it
  perform 1 from public.stock s
    where s.variant_id in (select i->>'id' from jsonb_array_elements(p_items) i)
    order by s.variant_id
    for update;

  select jsonb_agg(jsonb_build_object('id', s.variant_id, 'left', s.qty) order by s.variant_id)
    into v_short
    from (select i->>'id' as id, sum((i->>'qty')::integer) as qty from jsonb_array_elements(p_items) i group by 1) w
    join public.stock s on s.variant_id = w.id
    where s.qty < w.qty;
  if v_short is not null then
    return jsonb_build_object('ok', false, 'short', v_short);
  end if;

  with w as (
    select i->>'id' as id, sum((i->>'qty')::integer)::integer as qty from jsonb_array_elements(p_items) i group by 1
  ), done as (
    update public.stock s set qty = s.qty - w.qty, updated_at = now()
      from w where s.variant_id = w.id
      returning w.id, w.qty
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', done.id, 'qty', done.qty)), '[]'::jsonb) into v_taken from done;

  update public.stock_orders o set state = 'taken', taken = v_taken, updated_at = now() where o.order_ref = p_order;
  return jsonb_build_object('ok', true);
end;
$$;

-- Puts back exactly what a cancelled order took, once
create or replace function public.return_stock(p_order text)
returns void
language plpgsql
set search_path = ''
as $$
declare
  v_taken jsonb;
begin
  select o.taken into v_taken from public.stock_orders o
    where o.order_ref = p_order and o.state = 'taken' for update;
  if not found then
    return;
  end if;
  perform 1 from public.stock s
    where s.variant_id in (select i->>'id' from jsonb_array_elements(v_taken) i)
    order by s.variant_id
    for update;
  update public.stock s set qty = s.qty + t.qty, updated_at = now()
    from (select i->>'id' as id, (i->>'qty')::integer as qty from jsonb_array_elements(v_taken) i) t
    where s.variant_id = t.id;
  update public.stock_orders o set state = 'returned', updated_at = now() where o.order_ref = p_order;
end;
$$;

revoke all on function public.take_stock(text, jsonb, boolean) from public, anon, authenticated;
revoke all on function public.return_stock(text) from public, anon, authenticated;
grant execute on function public.take_stock(text, jsonb, boolean) to service_role;
grant execute on function public.return_stock(text) to service_role;

-- Let the website see the new table and functions straight away
notify pgrst, 'reload schema';
