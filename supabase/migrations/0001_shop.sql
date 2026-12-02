-- Telanganam shop database (Supabase / Postgres)
--
-- One shared copy of what today lives in each visitor's browser: stock and
-- food batches, staff prices and hidden products, coupons, orders, booking
-- enquiries, reviews, and the staff who run the shop.
--
-- Security model: every table has Row Level Security switched on and NO
-- policies for the public "anon" key, so a browser can't read or change
-- anything directly. All reads and writes go through the site's own server
-- routes (src/app/api/...), which use the service-role key, check the input
-- and, for staff actions, check the signed-in staff member's role.
--
-- Apply with the Supabase SQL editor (paste and Run) or `supabase db push`.

create extension if not exists pgcrypto;

-- ---------- Staff ----------------------------------------------------------

create table if not exists public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  -- owner: everything; manager: orders, stock, prices, coupons, enquiries,
  -- reviews; packer: orders (pack, ship) and stock only
  role text not null check (role in ('owner', 'manager', 'packer')),
  created_at timestamptz not null default now()
);

-- ---------- Catalogue settings (the catalogue itself stays in code) ---------

create table if not exists public.price_overrides (
  variant_id text primary key,
  price numeric(10, 2) not null check (price >= 0),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id)
);

create table if not exists public.hidden_products (
  product_id text primary key,
  hidden_at timestamptz not null default now(),
  hidden_by uuid references auth.users (id)
);

-- Non-food stock per size (food stock is the sum of its sellable batches)
create table if not exists public.stock (
  variant_id text primary key,
  qty integer not null check (qty >= 0),
  low_stock_limit integer not null default 3 check (low_stock_limit >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.batches (
  id uuid primary key default gen_random_uuid(),
  variant_id text not null,
  code text not null,
  made_on date not null,
  best_before date not null check (best_before > made_on),
  qty integer not null check (qty >= 0),
  created_at timestamptz not null default now()
);
create index if not exists batches_variant_idx on public.batches (variant_id, best_before);

-- ---------- Coupons ---------------------------------------------------------

create table if not exists public.coupons (
  code text primary key check (code = upper(code)),
  kind text not null check (kind in ('percent', 'flat')),
  value numeric(10, 2) not null check (value > 0),
  min_order numeric(10, 2) not null default 0,
  expires_on date,
  usage_limit integer check (usage_limit is null or usage_limit > 0),
  used integer not null default 0,
  active boolean not null default true,
  once_per_customer boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Orders ----------------------------------------------------------

create table if not exists public.orders (
  number text primary key,
  created_at timestamptz not null default now(),
  -- Customer
  name text not null,
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  email text not null default '',
  address text not null,
  city text not null,
  state text not null default '',
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  zone text not null check (zone in ('hyderabad', 'india')),
  marketing_opt_in boolean not null default false,
  gift_note text not null default '',
  -- Money (rupees, GST included)
  subtotal numeric(10, 2) not null,
  coupon_code text references public.coupons (code),
  discount numeric(10, 2) not null default 0,
  shipping numeric(10, 2) not null default 0,
  total numeric(10, 2) not null,
  tax jsonb,
  price_check jsonb,
  -- Progress
  status text not null default 'placed' check (status in ('placed', 'packed', 'shipped', 'delivered', 'cancelled')),
  payment text not null default 'pending' check (payment in ('pending', 'paid', 'refund-due', 'refunded')),
  courier text not null default '',
  awb text not null default '',
  return_request jsonb,
  -- Same checkout sent twice (double tap, refresh) gives back the first order
  checkout_key text unique
);
create index if not exists orders_phone_idx on public.orders (phone);
create index if not exists orders_status_idx on public.orders (status, created_at desc);

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_number text not null references public.orders (number) on delete cascade,
  product_id text not null,
  variant_id text not null,
  name text not null,
  variant_label text not null default '',
  sku text not null default '',
  hsn text not null default '',
  gst_rate numeric(5, 2) not null default 0,
  qty integer not null check (qty > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0),
  -- Food batches the packs came from, oldest first
  batches jsonb not null default '[]',
  tax jsonb
);
create index if not exists order_items_order_idx on public.order_items (order_number);

-- History shown to the customer and staff, and staff-only notes
create table if not exists public.order_events (
  id bigint generated always as identity primary key,
  order_number text not null references public.orders (number) on delete cascade,
  at timestamptz not null default now(),
  text text not null,
  by text not null check (by in ('customer', 'staff', 'system')),
  staff_only boolean not null default false,
  staff_id uuid references auth.users (id)
);
create index if not exists order_events_order_idx on public.order_events (order_number, at);

-- ---------- Booking enquiries ----------------------------------------------

create table if not exists public.enquiries (
  ref text primary key,
  created_at timestamptz not null default now(),
  service text not null,
  event_date date,
  guests integer check (guests is null or guests between 1 and 5000),
  area text not null default '',
  serving_style text not null default '',
  dishes text[] not null default '{}',
  name text not null,
  phone text not null check (phone ~ '^[6-9][0-9]{9}$'),
  notes text not null default '',
  marketing_opt_in boolean not null default false,
  status text not null default 'new' check (status in ('new', 'called', 'quoted', 'confirmed', 'done', 'lost')),
  quote numeric(12, 2),
  staff_notes jsonb not null default '[]'
);
create index if not exists enquiries_status_idx on public.enquiries (status, created_at desc);

-- ---------- Reviews ---------------------------------------------------------

create table if not exists public.reviews (
  id text primary key,
  product_id text not null,
  order_number text not null,
  rating smallint not null check (rating between 1 and 5),
  aspects jsonb not null default '{}',
  title text not null check (char_length(title) between 1 and 80),
  body text not null check (char_length(body) between 20 and 2000),
  recommend boolean not null,
  display_name text not null,
  city text not null default '',
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reply_text text,
  reply_at timestamptz,
  decided_by uuid references auth.users (id),
  -- One review per product per order
  unique (order_number, product_id)
);
create index if not exists reviews_product_idx on public.reviews (product_id, status, created_at desc);
create index if not exists reviews_pending_idx on public.reviews (status, created_at) where status = 'pending';

-- ---------- Security: no direct access with the public key -----------------

alter table public.staff enable row level security;
alter table public.price_overrides enable row level security;
alter table public.hidden_products enable row level security;
alter table public.stock enable row level security;
alter table public.batches enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.enquiries enable row level security;
alter table public.reviews enable row level security;

-- A signed-in staff member may read their own staff row (to know their role)
drop policy if exists "staff read own row" on public.staff;
create policy "staff read own row" on public.staff
  for select to authenticated using (user_id = auth.uid());

-- ---------- Placing an order in one step ------------------------------------
--
-- Takes the stock (food from the oldest batches that are still sellable),
-- counts the coupon use and saves the order, its items and its first event,
-- all at once, so two buyers can never both get the last pack. The server
-- route prices the order from the catalogue first and passes the result in.
-- Returns the saved order number; the same checkout_key returns the first
-- order again.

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
    number, name, phone, email, address, city, state, pincode, zone, marketing_opt_in, gift_note,
    subtotal, coupon_code, discount, shipping, total, tax, price_check, checkout_key
  ) values (
    p_order->>'number', p_order->>'name', p_order->>'phone', coalesce(p_order->>'email', ''),
    p_order->>'address', p_order->>'city', coalesce(p_order->>'state', ''), p_order->>'pincode',
    p_order->>'zone', coalesce((p_order->>'marketing_opt_in')::boolean, false), coalesce(p_order->>'gift_note', ''),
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
          -- Each food type keeps its own minimum shelf life (config minShelfDaysLeft)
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

-- Only the server (service role) may call it
revoke all on function public.place_order(jsonb, jsonb, integer) from public, anon, authenticated;

-- ---------- Starting coupons (the two the site already offers) -------------

insert into public.coupons (code, kind, value, min_order, once_per_customer)
values ('WELCOME10', 'percent', 10, 499, true), ('PANDUGA100', 'flat', 100, 999, false)
on conflict (code) do nothing;
