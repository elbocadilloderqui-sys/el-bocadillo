-- El Bocadillo · 01 · Esquema: tablas, tipos y relaciones
-- Spec: specs/006-backoffice-ventas/spec.md
-- Ejecutar en el SQL Editor de Supabase, en orden: 01 → 02 → 03 → 04.

create extension if not exists pgcrypto;

-- ─── Tipos ─────────────────────────────────────────────────────────────────
create type public.order_status as enum ('pendiente', 'confirmado', 'cancelado');
create type public.delivery_mode as enum ('retiro', 'delivery', 'local');
create type public.payment_method as enum ('efectivo', 'transferencia');

-- ─── Día comercial ─────────────────────────────────────────────────────────
-- El local cierra a las 03:00 y la caja corta a las 05:00 (hora de Argentina):
-- un pedido del 28/12 a las 04:59 pertenece a la caja del 27/12.
create or replace function public.business_day(ts timestamptz)
returns date
language sql
stable
set search_path = ''
as $$
  select ((ts at time zone 'America/Argentina/Buenos_Aires') - interval '5 hours')::date
$$;

create or replace function public.current_business_day()
returns date
language sql
stable
set search_path = ''
as $$
  select public.business_day(now())
$$;

-- ─── Clientes (leads) ──────────────────────────────────────────────────────
-- Uno por teléfono (solo dígitos). Se crea o actualiza con cada pedido que trae teléfono.
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  phone text not null unique check (phone ~ '^[0-9]{6,20}$'),
  name text,
  last_address text,
  notes text,
  first_order_at timestamptz not null default now(),
  last_order_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ─── Pedidos ───────────────────────────────────────────────────────────────
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  -- Número interno correlativo (1, 2, 3…).
  number bigint generated always as identity unique,
  -- Código que figura en el mensaje de WhatsApp ("B-1234"). No es único: sirve para encontrarlo en el chat.
  code text not null,
  -- Generado en el navegador al enviar: el mismo envío nunca se guarda dos veces.
  client_ref uuid not null unique,
  customer_id uuid references public.customers (id) on delete set null,
  status public.order_status not null default 'pendiente',

  -- Entrega
  mode public.delivery_mode not null,
  customer_name text not null,
  customer_phone text,
  street text,
  between_streets text,
  address_reference text,

  -- Pago: lo que eligió el cliente y lo que cargó el local al confirmar.
  payment_method public.payment_method not null,
  cash_amount integer check (cash_amount >= 0),
  paid_with public.payment_method,

  notes text,

  -- Importes en pesos enteros. El subtotal lo recalcula el servidor con los precios del menú.
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer check (delivery_fee >= 0),
  total integer generated always as (subtotal + coalesce(delivery_fee, 0)) stored,

  -- El texto exacto que se mandó por WhatsApp (sale de buildTicket).
  ticket_text text not null,
  admin_note text,
  user_agent text,

  business_day date not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  confirmed_at timestamptz,
  cancelled_at timestamptz
);

create index orders_business_day_status_idx on public.orders (business_day, status);
create index orders_status_created_idx on public.orders (status, created_at desc);
create index orders_customer_idx on public.orders (customer_id);

-- ─── Ítems del pedido ──────────────────────────────────────────────────────
-- Se guarda una foto del producto (nombre, precio) al momento del pedido:
-- si mañana cambia el menú, el historial no cambia.
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  position smallint not null,
  product_id text not null,
  product_name text not null,
  category_id text not null,
  variant_id text,
  variant_label text,
  qty integer not null check (qty between 1 and 99),
  unit_price integer not null check (unit_price >= 0),
  line_total integer not null check (line_total >= 0),
  -- [{ "id": "panceta", "label": "Panceta", "price": 1500 }]
  extras jsonb not null default '[]'::jsonb,
  removed text[] not null default '{}',
  note text
);

create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);

-- ─── Administradores ───────────────────────────────────────────────────────
-- Usuarios de Supabase Auth que pueden entrar a /admin.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

-- ─── Triggers ──────────────────────────────────────────────────────────────
create or replace function public.orders_before_insert()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.business_day := public.business_day(new.created_at);
  return new;
end;
$$;

create trigger orders_before_insert
before insert on public.orders
for each row execute function public.orders_before_insert();

-- Marca cuándo se confirmó o canceló; volver a "pendiente" limpia las marcas.
create or replace function public.orders_before_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    new.confirmed_at := case when new.status = 'confirmado' then now() end;
    new.cancelled_at := case when new.status = 'cancelado' then now() end;
  end if;
  return new;
end;
$$;

create trigger orders_before_update
before update on public.orders
for each row execute function public.orders_before_update();
