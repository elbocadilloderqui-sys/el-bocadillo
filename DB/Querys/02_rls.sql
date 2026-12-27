-- El Bocadillo · 02 · Seguridad: RLS y permisos
-- Spec: specs/006-backoffice-ventas/spec.md
-- Ejecutar en el SQL Editor de Supabase, en orden: 01 → 02 → 03 → 04.

-- Reglas:
-- • El público (anon) no lee ni escribe nada. Los pedidos entran por /api/orders,
--   que usa la secret key en el servidor y llama a create_order (03).
-- • Un usuario logueado solo ve datos si está en public.admins.
-- • El admin solo puede cambiar estado, envío, medio de pago final y nota del pedido;
--   los importes y el ticket quedan como llegaron.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()))
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.admins enable row level security;

revoke all on public.customers, public.orders, public.order_items, public.admins from anon;
revoke all on public.customers, public.orders, public.order_items, public.admins from authenticated;

grant select on public.customers, public.orders, public.order_items, public.admins to authenticated;

-- El servidor (secret key = rol service_role) guarda los pedidos con create_order.
-- Los proyectos nuevos de Supabase no dan permisos automáticos sobre tablas creadas por SQL.
grant usage on schema public to service_role;
grant select, insert, update on public.customers, public.orders, public.order_items to service_role;
grant select on public.admins to service_role;
grant update (status, delivery_fee, paid_with, admin_note) on public.orders to authenticated;
grant update (name, notes) on public.customers to authenticated;

drop policy if exists "admin lee pedidos" on public.orders;
create policy "admin lee pedidos" on public.orders
  for select to authenticated using ((select public.is_admin()));

drop policy if exists "admin actualiza pedidos" on public.orders;
create policy "admin actualiza pedidos" on public.orders
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "admin lee items" on public.order_items;
create policy "admin lee items" on public.order_items
  for select to authenticated using ((select public.is_admin()));

drop policy if exists "admin lee clientes" on public.customers;
create policy "admin lee clientes" on public.customers
  for select to authenticated using ((select public.is_admin()));

drop policy if exists "admin actualiza clientes" on public.customers;
create policy "admin actualiza clientes" on public.customers
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "cada admin ve su fila" on public.admins;
create policy "cada admin ve su fila" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));
