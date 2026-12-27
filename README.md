# El Bocadillo · Pedidos por WhatsApp

Página de pedidos de **El Bocadillo** (smash burgers, Manuel Dorrego 413, Presidente Derqui). El local la manda como respuesta automática por WhatsApp: el cliente arma el pedido, elige entrega y pago, y al confirmar se abre WhatsApp con la **comanda escrita y estructurada** lista para enviar.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Vitest · Supabase (pedidos, auth del admin) · deploy en Vercel. El carrito vive en el navegador; cada pedido enviado se guarda para el backoffice.

## Backoffice de ventas (`/admin`)

Cada pedido que sale por WhatsApp queda guardado como **por confirmar**. El dueño entra a `/admin`, confirma los que tomó (cargando el envío real) y eso arma la caja del día (corta a las 05:00), los reportes por día/mes/año, los más vendidos y la lista de clientes. Spec: `specs/006-backoffice-ventas/spec.md`.

Puesta en marcha:
1. Crear el proyecto en Supabase y correr `DB/Querys/01…04` en el SQL Editor (ver `DB/README.md`).
2. `cp .env.example .env.local` y completar las 3 variables (también en Vercel).
3. Crear el usuario admin (pasos en `DB/Querys/04_admin.sql`).

Sin `.env`, la página de pedidos funciona igual que antes; solo no se guarda nada.

## Desarrollo

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm test         # tests de precios, mensaje, horario y validación
pnpm lint && pnpm typecheck
pnpm build
```

## Dónde se cambia cada cosa

| Qué | Archivo |
|---|---|
| Productos, precios, agregados | `src/data/menu.ts` |
| Número de WhatsApp | `src/lib/order/message.ts` (`WHATSAPP_NUMBER`) |
| Formato del mensaje | `src/lib/order/message.ts` |
| Horarios | `src/lib/order/hours.ts` |
| Colores y tipografías | `src/app/globals.css`, `src/app/layout.tsx` (ver `DESIGN.md`) |
| Base de datos y queries | `DB/README.md`, `DB/Querys/` |
| Backoffice | `src/app/admin/`, `src/components/admin/`, `src/lib/admin/` |
| Registro de pedidos | `src/app/api/orders/route.ts`, `src/lib/order/record.ts` |
| Logo | copiar `public/logo.png` (se detecta solo) |
| Fotos de productos | copiar `public/menu/<id-del-producto>.jpg` (se detectan solas) |

## Cómo trabajamos

- **Spec Driven Development**: toda funcionalidad nace en `specs/` (ver `specs/README.md`). Roadmap en `specs/roadmap.md`.
- **Ramas y PRs**: nada directo a `main`; rama `feat/NNN-...` + `gh pr create`.
- **Diseño**: `PRODUCT.md` (producto), `DESIGN.md` (sistema visual), `.impeccable/surfaces/` (contrato de dirección). Mobile first.
- **graphify**: mapa del proyecto en `graphify-out/GRAPH_REPORT.md`; actualizar con `/graphify . --update` tras cambios relevantes.
