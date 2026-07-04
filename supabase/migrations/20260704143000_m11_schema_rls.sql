-- M-11: enums, tables, constraints, triggers, RLS (deny-by-default, own-rows, admin read-all)
-- Applied to project ffdxsjqqpgifxolgeyhw on 2026-07-04 via Supabase MCP.
-- Admin = verified JWT email itzik.pop@gmail.com (read-only across all rows).

-- Enums
create type public.transaction_kind as enum ('income','expense');
create type public.payment_method  as enum ('salary','cash','transfer','bit','paybox','other');
create type public.work_type       as enum ('regular','casual');

-- Admin check via verified JWT email (email confirmation is ON; no self-escalation surface)
create or replace function public.ip_is_admin()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'itzik.pop@gmail.com'
$$;

-- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  email text,
  avatar_url text,
  primary_provider text,
  linked_providers text[] not null default '{}',
  birth_date date,
  theme_pref text check (theme_pref in ('light','dark')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- transactions
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind public.transaction_kind not null,
  amount numeric(12,2) not null check (amount > 0),
  occurred_on date not null default current_date,
  description text,
  payment_method public.payment_method not null,
  work_type public.work_type,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_payment_method_by_kind check (
    (kind = 'income'  and payment_method in ('salary','cash','transfer','bit','paybox','other'))
    or
    (kind = 'expense' and payment_method in ('cash','transfer','bit','paybox','other'))
  ),
  constraint chk_work_type_by_kind check (
    (kind = 'income') or (work_type is null)
  )
);

create index idx_tx_user_date on public.transactions (user_id, occurred_on desc);

-- updated_at trigger (SECURITY INVOKER per house rule)
create or replace function public.ip_set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated
  before update on public.profiles
  for each row execute function public.ip_set_updated_at();

create trigger trg_transactions_updated
  before update on public.transactions
  for each row execute function public.ip_set_updated_at();

-- ---------- RLS: profiles ----------
alter table public.profiles enable row level security;
alter table public.profiles force  row level security;

revoke all on public.profiles from anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "profiles_delete_own" on public.profiles
  for delete to authenticated using (id = (select auth.uid()));
create policy "profiles_select_admin" on public.profiles
  for select to authenticated using ((select public.ip_is_admin()));

-- ---------- RLS: transactions ----------
alter table public.transactions enable row level security;
alter table public.transactions force  row level security;

revoke all on public.transactions from anon, authenticated;
grant select, insert, update, delete on public.transactions to authenticated;

create policy "tx_select_own" on public.transactions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "tx_insert_own" on public.transactions
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "tx_update_own" on public.transactions
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "tx_delete_own" on public.transactions
  for delete to authenticated using (user_id = (select auth.uid()));
create policy "tx_select_admin" on public.transactions
  for select to authenticated using ((select public.ip_is_admin()));
