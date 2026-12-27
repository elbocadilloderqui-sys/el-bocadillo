-- El Bocadillo · 00 · BORRA TODO (solo para empezar de 0)
-- ⚠️  Elimina tablas, pedidos, clientes y funciones del backoffice. No se puede deshacer.
-- No toca los usuarios de Supabase Auth.
-- Después de correr esto, ejecutar 01 → 02 → 03 → 04.

drop view if exists public.customer_leads;
drop function if exists public.top_products(date, date, integer);
drop function if exists public.sales_series(date, date, text);
drop function if exists public.sales_summary(date, date);
drop function if exists public.create_order(jsonb);
drop table if exists public.order_items;
drop table if exists public.orders;
drop table if exists public.customers;
drop table if exists public.admins;
drop function if exists public.is_admin();
drop function if exists public.orders_before_update();
drop function if exists public.orders_before_insert();
drop function if exists public.current_business_day();
drop function if exists public.business_day(timestamptz);
drop type if exists public.order_status;
drop type if exists public.delivery_mode;
drop type if exists public.payment_method;
