-- Staff's price changes and hidden products, shared by every device
-- (src/lib/shelf-server.ts). Run once in Supabase > SQL Editor.
-- It stands alone and is safe to run again: changes already there are kept.

-- One row for each change. No row: the website's own price, and shown.
create table if not exists public.product_changes (
  kind text not null check (kind in ('price', 'hidden')),
  -- price: the size's id. hidden: the product's id
  id text not null check (char_length(id) between 1 and 80),
  -- Whole rupees; only for a price
  price integer check (price between 1 and 1000000),
  updated_at timestamptz not null default now(),
  primary key (kind, id),
  check ((kind = 'price') = (price is not null))
);

-- No policies, so only the website's server can read or change them
alter table public.product_changes enable row level security;
revoke all on public.product_changes from anon, authenticated;
grant select, insert, update, delete on public.product_changes to service_role;

-- Let the website see the new table straight away
notify pgrst, 'reload schema';
