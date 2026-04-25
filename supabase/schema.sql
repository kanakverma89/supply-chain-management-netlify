create extension if not exists "pgcrypto";

create type public.user_role as enum ('admin', 'supplier', 'warehouse_manager');
create type public.order_status as enum ('pending', 'shipped', 'delivered');
create type public.shipment_status as enum ('pending', 'in_transit', 'delivered');

create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role public.user_role not null,
  company_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.warehouses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null,
  manager_id uuid references public.user_profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sku text not null unique,
  category text not null,
  price numeric(12, 2) not null check (price >= 0),
  description text,
  reorder_threshold integer not null default 20,
  supplier_id uuid references public.user_profiles(id) on delete set null,
  created_by uuid not null references public.user_profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  warehouse_id uuid not null references public.warehouses(id) on delete cascade,
  quantity integer not null default 0,
  reserved_quantity integer not null default 0,
  updated_at timestamptz not null default now(),
  unique(product_id, warehouse_id)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  product_id uuid not null references public.products(id) on delete restrict,
  supplier_id uuid not null references public.user_profiles(id) on delete restrict,
  warehouse_id uuid not null references public.warehouses(id) on delete restrict,
  quantity integer not null check (quantity > 0),
  unit_cost numeric(12, 2) not null check (unit_cost >= 0),
  status public.order_status not null default 'pending',
  expected_delivery date,
  notes text,
  created_by uuid not null references public.user_profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  tracking_number text not null unique,
  carrier text not null,
  status public.shipment_status not null default 'pending',
  dispatched_at timestamptz,
  delivered_at timestamptz,
  timeline jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.user_profiles(id) on delete restrict,
  actor_role public.user_role not null,
  entity_type text not null,
  entity_id text not null,
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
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

drop trigger if exists set_products_updated_at on public.products;
create trigger set_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists set_inventory_updated_at on public.inventory;
create trigger set_inventory_updated_at
before update on public.inventory
for each row execute function public.set_updated_at();

drop trigger if exists set_orders_updated_at on public.orders;
create trigger set_orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

drop trigger if exists set_shipments_updated_at on public.shipments;
create trigger set_shipments_updated_at
before update on public.shipments
for each row execute function public.set_updated_at();

create or replace view public.inventory_summary as
select
  p.id as product_id,
  p.name as product_name,
  p.sku,
  p.category,
  p.reorder_threshold,
  coalesce(sum(i.quantity), 0) as total_quantity,
  coalesce(sum(i.quantity - i.reserved_quantity), 0) as available_quantity,
  coalesce(sum(i.quantity - i.reserved_quantity), 0) <= p.reorder_threshold as low_stock
from public.products p
left join public.inventory i on i.product_id = p.id
group by p.id;

create or replace view public.dashboard_kpis as
select
  coalesce(sum(quantity), 0)::integer as total_inventory,
  coalesce((select count(*) from public.orders where status = 'pending'), 0)::integer as pending_orders,
  coalesce((select count(*) from public.shipments where status = 'delivered'), 0)::integer as delivered_shipments,
  coalesce((select count(*) from public.inventory_summary where low_stock = true), 0)::integer as low_stock_items
from public.inventory;

alter table public.user_profiles enable row level security;
alter table public.warehouses enable row level security;
alter table public.products enable row level security;
alter table public.inventory enable row level security;
alter table public.orders enable row level security;
alter table public.shipments enable row level security;
alter table public.audit_logs enable row level security;

create policy "Profiles are viewable by authenticated users"
on public.user_profiles for select
to authenticated
using (true);

create policy "Products are viewable by authenticated users"
on public.products for select
to authenticated
using (true);

create policy "Inventory is viewable by authenticated users"
on public.inventory for select
to authenticated
using (true);

create policy "Orders are viewable by authenticated users"
on public.orders for select
to authenticated
using (true);

create policy "Shipments are viewable by authenticated users"
on public.shipments for select
to authenticated
using (true);

create policy "Warehouses are viewable by authenticated users"
on public.warehouses for select
to authenticated
using (true);

create policy "Audit logs are viewable by admins"
on public.audit_logs for select
to authenticated
using (
  exists (
    select 1
    from public.user_profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  )
);
