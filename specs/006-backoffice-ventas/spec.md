# 006 — Backoffice de ventas (/admin)

- **Estado:** implementada (pendiente de conectar Supabase)
- **Rama/PR:** `feat/006-backoffice-ventas`

## Contexto
Hasta ahora el pedido terminaba en WhatsApp y no quedaba registro. El local no sabe cuánto vendió en el día, qué se vende más ni quién pide. Esta spec convierte la página en una herramienta de ventas: cada pedido enviado queda guardado, el local lo confirma a mano cuando lo toma y eso arma la caja del día, los reportes y una lista de clientes (leads).

## Referentes
- **Fudo / Toast / Square POS**: la "caja del día" es lo primero que se ve, grande, con cantidad de pedidos y ticket promedio debajo.
- **PedidosYa / Rappi Partner Portal**: lista de pedidos entrantes con estado y acciones Aceptar / Rechazar en la misma tarjeta.
- **Shopify Analytics**: selector de período (día / mes / año), serie de ventas y ranking de productos.
Se toman la estructura y los flujos; la piel es la de El Bocadillo (DESIGN.md).

## Alcance
### Incluye
- Registro automático del pedido al tocar "Enviar pedido" (sin frenar ni demorar la apertura de WhatsApp).
- Login de administrador en `/admin/login` (Supabase Auth, email y contraseña). Un solo admin por ahora.
- `/admin`: caja del día con switch con/sin envío, pendientes, ticket promedio, ventas de los últimos 14 días, más vendidos de 30 días y pedidos por confirmar.
- `/admin/pedidos`: pedidos por día comercial y estado; confirmar (cargando costo de envío real y medio de pago final), cancelar, volver a pendiente.
- `/admin/reportes`: día / mes / año con navegación, resumen, gráfico y ranking de productos y combos.
- `/admin/clientes`: leads por teléfono con pedidos hechos, concretados, total gastado y acceso directo a WhatsApp.
- Queries para crear la base de 0 en `DB/Querys` y `.env.example`.

### No incluye
- Marcar pedidos como "perdidos" automáticamente (queda como extra a ofrecer; ver roadmap).
- Varios usuarios o roles. Edición del menú desde el panel. Pagos online.

## Requisitos
- R1: Al enviar, el navegador hace `POST /api/orders` con `keepalive` y abre WhatsApp en el mismo gesto. Si la base falla o no está configurada, el cliente no se entera y WhatsApp se abre igual.
- R2: El servidor no confía en precios del navegador: valida productos, variantes, extras e ingredientes contra `src/data/menu.ts`, recalcula importes y genera el ticket con `buildTicket`.
- R3: Cada envío lleva un `client_ref` (UUID); repetirlo no duplica el pedido.
- R4: Día comercial de 05:00 a 05:00 hora de Argentina. Todos los totales se agrupan por día comercial.
- R5: La caja cuenta solo pedidos confirmados. Se muestra con envío (`total`) y sin envío (`subtotal`).
- R6: Al confirmar un delivery se carga el costo de envío real; en cualquier pedido se puede corregir el medio de pago final.
- R7: Los pedidos quedan pendientes hasta que el admin los confirme o cancele. Sin vencimiento automático.
- R8: `/admin/*` exige sesión (proxy) y ser admin (chequeo en servidor + RLS en la base).
- R9: Mobile first: barra de navegación inferior en el celular, botones ≥ 44px.
- R10: Botón "Actualizar" en el encabezado de todo el panel: vuelve a pedir los datos de la pantalla actual para ver pedidos nuevos sin recargar la página.

## Criterios de aceptación
- [ ] CA1: Con la base configurada, un pedido enviado aparece como pendiente en `/admin/pedidos` con el mismo texto que llegó por WhatsApp.
- [ ] CA2: Sin `.env`, la página de pedidos funciona igual que antes.
- [ ] CA3: Un pedido creado a las 04:59 del 28/12 figura en el día 27/12; uno de las 05:00 en el 28/12.
- [ ] CA4: Confirmar un delivery con envío $2.000 suma su subtotal a "sin envío" y subtotal + $2.000 a "con envío".
- [ ] CA5: Un usuario logueado que no está en `admins` no ve ningún dato.
- [ ] CA6: Mandar precios alterados desde el navegador no cambia los importes guardados.
- [ ] CA8: Con /admin abierto, un pedido nuevo aparece al tocar "Actualizar".
- [ ] CA7: `pnpm test && pnpm lint && pnpm typecheck && pnpm build` pasan.

## Modelo de datos
Ver `DB/README.md` y `DB/Querys/`.
- `customers` (teléfono único) 1:N `orders` 1:N `order_items`; `admins` 1:1 `auth.users`.
- `orders.total` = `subtotal + delivery_fee` (columna generada). `orders.business_day` se calcula por trigger.
- Reportes como funciones SQL (`sales_summary`, `sales_series`, `top_products`) y vista `customer_leads`, todas sujetas a RLS.

Código:
- `src/lib/order/record.ts`: validación y armado del pedido en el servidor (puro, con tests).
- `src/lib/admin/business-day.ts`: día comercial y rangos (puro, con tests).
- `src/app/api/orders/route.ts`, `src/proxy.ts`, `src/lib/supabase/*`, `src/app/admin/**`.

## Decisiones
| Decisión | Alternativas | Motivo |
|----------|--------------|--------|
| Guardar desde un Route Handler con la secret key | Insert directo desde el navegador con la publishable key | El navegador no puede tocar la base; el servidor valida y recalcula precios. |
| Alta atómica con la función `create_order` | Tres inserts desde supabase-js | supabase-js no tiene transacciones; un pedido nunca queda sin ítems. |
| El código del WhatsApp (`B-1234`) se guarda tal cual, más un número correlativo interno | Esperar a la base para numerar | WhatsApp tiene que abrirse en el mismo toque (bloqueo de pop-ups) y sin depender de la red. |
| Día comercial calculado en Postgres | Calcularlo en JS | Una sola fuente de verdad para reportes; JS replica la regla solo para elegir rangos. |
| Gráficos en SVG/CSS propios | Librería de gráficos | Dos gráficos de barras no justifican la dependencia. |
| Proxy de Next 16 + `requireAdmin` + RLS | Solo proxy | Defensa en capas: el proxy redirige, el servidor verifica, la base filtra. |

## Preguntas abiertas
- ¿El teléfono debería ser obligatorio en el checkout? Hoy es opcional y los pedidos sin teléfono no aparecen como leads.
