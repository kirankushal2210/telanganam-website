-- The shop's inbox: every order, booking enquiry, newsletter sign-up and
-- customer's cancel or return request the website receives (src/lib/inbox.ts).
-- Run once in Supabase > SQL Editor.
-- It stands alone: 0001 and 0002 are not needed first. Safe to run again,
-- and run it again if you ran it before 25 December 2026: the last lines let
-- an older table keep cancel and return requests too.

create table if not exists public.inbox (
  kind text not null,
  ref text not null check (char_length(ref) between 1 and 160),
  payload jsonb not null,
  created_at timestamptz not null default now(),
  primary key (kind, ref)
);
create index if not exists inbox_newest_idx on public.inbox (kind, created_at desc);

-- Customers' details: no policies, so only the website's server can read it
alter table public.inbox enable row level security;
revoke all on public.inbox from anon, authenticated;
grant select, insert, update, delete on public.inbox to service_role;

-- The kinds the website writes ('request' = a customer's cancel or return)
alter table public.inbox drop constraint if exists inbox_kind_check;
alter table public.inbox add constraint inbox_kind_check
  check (kind in ('order', 'enquiry', 'newsletter', 'request'));
