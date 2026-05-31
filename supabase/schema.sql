create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_name text not null,
  phone text not null,
  wilaya text not null,
  price numeric(12, 2) not null check (price >= 0),
  status text not null check (status in ('pending', 'shipped', 'delivered', 'returned')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.profits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_cost numeric(12, 2) not null check (product_cost >= 0),
  selling_price numeric(12, 2) not null check (selling_price >= 0),
  ads_cost numeric(12, 2) not null check (ads_cost >= 0),
  delivery_cost numeric(12, 2) not null check (delivery_cost >= 0),
  return_rate numeric(5, 2) not null check (return_rate >= 0 and return_rate <= 100),
  net_profit numeric(12, 2) not null,
  profit_per_order numeric(12, 2) not null,
  break_even_point numeric(12, 2) not null,
  roas numeric(12, 4) not null,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_orders_updated_at on public.orders;
create trigger set_orders_updated_at
before update on public.orders
for each row
execute function public.set_updated_at();

create or replace function public.create_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists create_user_profile on auth.users;
create trigger create_user_profile
after insert on auth.users
for each row
execute function public.create_user_profile();

alter table public.users enable row level security;
alter table public.orders enable row level security;
alter table public.profits enable row level security;

drop policy if exists "Users read own profile" on public.users;
create policy "Users read own profile"
on public.users for select
using (auth.uid() = id);

drop policy if exists "Users update own profile" on public.users;
create policy "Users update own profile"
on public.users for update
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "Orders are user scoped select" on public.orders;
create policy "Orders are user scoped select"
on public.orders for select
using (auth.uid() = user_id);

drop policy if exists "Orders are user scoped insert" on public.orders;
create policy "Orders are user scoped insert"
on public.orders for insert
with check (auth.uid() = user_id);

drop policy if exists "Orders are user scoped update" on public.orders;
create policy "Orders are user scoped update"
on public.orders for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Orders are user scoped delete" on public.orders;
create policy "Orders are user scoped delete"
on public.orders for delete
using (auth.uid() = user_id);

drop policy if exists "Profits are user scoped select" on public.profits;
create policy "Profits are user scoped select"
on public.profits for select
using (auth.uid() = user_id);

drop policy if exists "Profits are user scoped insert" on public.profits;
create policy "Profits are user scoped insert"
on public.profits for insert
with check (auth.uid() = user_id);

create index if not exists orders_user_id_created_at_idx on public.orders(user_id, created_at desc);
create index if not exists profits_user_id_created_at_idx on public.profits(user_id, created_at desc);
