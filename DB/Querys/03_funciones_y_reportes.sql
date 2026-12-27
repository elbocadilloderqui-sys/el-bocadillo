-- El Bocadillo · 03 · Alta de pedidos y reportes
-- Spec: specs/006-backoffice-ventas/spec.md
-- Ejecutar en el SQL Editor de Supabase, en orden: 01 → 02 → 03 → 04.

-- ─── Alta de pedido (solo servidor) ────────────────────────────────────────
-- La llama /api/orders con la secret key. Guarda cliente, pedido e ítems en una
-- sola transacción. Si el client_ref ya existe, devuelve el pedido existente.
create or replace function public.create_order(p jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_order_id uuid;
  v_customer_id uuid;
  v_phone text := nullif(p ->> 'customer_phone', '');
begin
  select o.id into v_order_id from public.orders o where o.client_ref = (p ->> 'client_ref')::uuid;
  if v_order_id is not null then
    return v_order_id;
  end if;

  if v_phone is not null then
    insert into public.customers as c (phone, name, last_address)
    values (v_phone, p ->> 'customer_name', nullif(p ->> 'street', ''))
    on conflict (phone) do update set
      name = excluded.name,
      last_address = coalesce(excluded.last_address, c.last_address),
      last_order_at = now()
    returning c.id into v_customer_id;
  end if;

  insert into public.orders (
    code, client_ref, customer_id, mode, customer_name, customer_phone,
    street, between_streets, address_reference,
    payment_method, cash_amount, notes, subtotal, ticket_text, user_agent
  ) values (
    p ->> 'code',
    (p ->> 'client_ref')::uuid,
    v_customer_id,
    (p ->> 'mode')::public.delivery_mode,
    p ->> 'customer_name',
    v_phone,
    nullif(p ->> 'street', ''),
    nullif(p ->> 'between_streets', ''),
    nullif(p ->> 'address_reference', ''),
    (p ->> 'payment_method')::public.payment_method,
    (p ->> 'cash_amount')::integer,
    nullif(p ->> 'notes', ''),
    (p ->> 'subtotal')::integer,
    p ->> 'ticket_text',
    p ->> 'user_agent'
  )
  on conflict (client_ref) do nothing
  returning id into v_order_id;

  -- Otro envío idéntico ganó la carrera: devolvemos ese.
  if v_order_id is null then
    select o.id into v_order_id from public.orders o where o.client_ref = (p ->> 'client_ref')::uuid;
    return v_order_id;
  end if;

  insert into public.order_items (
    order_id, position, product_id, product_name, category_id,
    variant_id, variant_label, qty, unit_price, line_total, extras, removed, note
  )
  select
    v_order_id,
    i.ord::smallint,
    i.item ->> 'product_id',
    i.item ->> 'product_name',
    i.item ->> 'category_id',
    nullif(i.item ->> 'variant_id', ''),
    nullif(i.item ->> 'variant_label', ''),
    (i.item ->> 'qty')::integer,
    (i.item ->> 'unit_price')::integer,
    (i.item ->> 'line_total')::integer,
    coalesce(i.item -> 'extras', '[]'::jsonb),
    coalesce(array(select jsonb_array_elements_text(i.item -> 'removed')), '{}'),
    nullif(i.item ->> 'note', '')
  from jsonb_array_elements(p -> 'items') with ordinality as i (item, ord);

  return v_order_id;
end;
$$;

revoke all on function public.create_order(jsonb) from public, anon, authenticated;
grant execute on function public.create_order(jsonb) to service_role;

-- ─── Reportes (los ve solo el admin: respetan RLS) ─────────────────────────
-- Todo se agrupa por día comercial (corte 05:00). La caja cuenta solo pedidos confirmados.

-- Resumen de un rango de días comerciales (ambos inclusive).
create or replace function public.sales_summary(p_from date, p_to date)
returns table (
  confirmed_count bigint,
  pending_count bigint,
  cancelled_count bigint,
  subtotal_sum bigint,
  delivery_sum bigint,
  total_sum bigint,
  avg_ticket bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    count(*) filter (where o.status = 'confirmado'),
    count(*) filter (where o.status = 'pendiente'),
    count(*) filter (where o.status = 'cancelado'),
    coalesce(sum(o.subtotal) filter (where o.status = 'confirmado'), 0),
    coalesce(sum(o.delivery_fee) filter (where o.status = 'confirmado'), 0),
    coalesce(sum(o.total) filter (where o.status = 'confirmado'), 0),
    coalesce(round(avg(o.total) filter (where o.status = 'confirmado')), 0)::bigint
  from public.orders o
  where o.business_day between p_from and p_to
$$;

-- Serie para gráficos: un renglón por día o por mes, con ceros donde no hubo ventas.
create or replace function public.sales_series(p_from date, p_to date, p_grain text)
returns table (
  bucket date,
  orders_count bigint,
  subtotal_sum bigint,
  total_sum bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  with buckets as (
    select generate_series(
      date_trunc(p_grain, p_from::timestamp),
      date_trunc(p_grain, p_to::timestamp),
      ('1 ' || p_grain)::interval
    )::date as bucket
    where p_grain in ('day', 'month')
  )
  select
    b.bucket,
    count(o.id),
    coalesce(sum(o.subtotal), 0),
    coalesce(sum(o.total), 0)
  from buckets b
  left join public.orders o
    on o.status = 'confirmado'
   and o.business_day between p_from and p_to
   and date_trunc(p_grain, o.business_day::timestamp)::date = b.bucket
  group by b.bucket
  order by b.bucket
$$;

-- Ranking de productos y combos vendidos (solo pedidos confirmados).
create or replace function public.top_products(p_from date, p_to date, p_limit integer default 10)
returns table (
  product_id text,
  product_name text,
  category_id text,
  qty bigint,
  revenue bigint
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    i.product_id,
    max(i.product_name),
    max(i.category_id),
    sum(i.qty),
    sum(i.line_total)
  from public.order_items i
  join public.orders o on o.id = i.order_id
  where o.status = 'confirmado'
    and o.business_day between p_from and p_to
  group by i.product_id
  order by sum(i.qty) desc, sum(i.line_total) desc
  limit p_limit
$$;

-- Clientes / leads: cuántas veces pidieron, cuántas se concretaron y cuánto gastaron.
create or replace view public.customer_leads
with (security_invoker = true)
as
select
  c.id,
  c.phone,
  c.name,
  c.last_address,
  c.first_order_at,
  c.last_order_at,
  count(o.id) as orders_count,
  count(o.id) filter (where o.status = 'confirmado') as confirmed_count,
  count(o.id) filter (where o.status = 'pendiente') as pending_count,
  coalesce(sum(o.total) filter (where o.status = 'confirmado'), 0) as total_spent
from public.customers c
left join public.orders o on o.customer_id = c.id
group by c.id;

revoke all on public.customer_leads from anon;
grant select on public.customer_leads to authenticated;

revoke all on function public.sales_summary(date, date) from public, anon;
revoke all on function public.sales_series(date, date, text) from public, anon;
revoke all on function public.top_products(date, date, integer) from public, anon;
grant execute on function public.sales_summary(date, date) to authenticated;
grant execute on function public.sales_series(date, date, text) to authenticated;
grant execute on function public.top_products(date, date, integer) to authenticated;
