# Graph Report - el-bocadillo  (2026-12-27)

## Corpus Check
- Corpus is ~34,296 words - fits in a single context window. You may not need a graph.

## Summary
- 539 nodes · 1288 edges · 27 communities (24 shown, 3 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 45 edges (avg confidence: 0.87)
- Token cost: 128,896 input · 0 output

## Community Hubs (Navigation)
- Backoffice: páginas y vistas
- Pedido: checkout y menú
- Página de pedido y comanda
- Modelo de datos y caja
- Contrato de superficie y diseño
- Esquema SQL y triggers
- Producto y horarios
- Acciones del admin
- Tarjeta de pedido y acciones
- Config TypeScript
- Dependencias de desarrollo
- Sistema de diseño
- Config Next y layout del panel
- README y puesta en marcha
- Horarios del local
- Fotos de burgers
- Layout raíz y fuentes
- Reglas del proyecto
- Dependencias de runtime
- API de pedidos
- Scripts de pnpm
- ESLint
- Proxy y sesión Supabase
- Vitest
- Hojas (dialog)
- Workspace pnpm
- Plantilla de specs

## God Nodes (most connected - your core abstractions)
1. `formatMoney()` - 29 edges
2. `DESIGN.md — Design System El Bocadillo` - 20 edges
3. `Spec 006 — Backoffice de ventas (/admin)` - 20 edges
4. `react` - 19 edges
5. `OrderApp()` - 19 edges
6. `ReportsView()` - 18 edges
7. `lucide-react` - 17 edges
8. `ComandaPanel()` - 16 edges
9. `compilerOptions` - 16 edges
10. `DashboardView()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `CLAUDE.md project rules` --references--> `buildTicket()`  [EXTRACTED]
  CLAUDE.md → src/lib/order/message.ts
- `Own-world: Noche de local + papel térmico` --semantically_similar_to--> `Tokens de color (ground, surface, raised, gold, paper)`  [INFERRED] [semantically similar]
  .impeccable/surfaces/src-app-page-tsx.md → DESIGN.md
- `Form: mostrador de cadena sobre mármol de barrio` --semantically_similar_to--> `North Star: el mostrador de cadena con mármol de barrio`  [INFERRED] [semantically similar]
  .impeccable/surfaces/src-app-page-tsx.md → DESIGN.md
- `src/lib/admin/business-day.ts (día comercial)` --semantically_similar_to--> `Día comercial (corte 05:00 ART)`  [INFERRED] [semantically similar]
  specs/006-backoffice-ventas/spec.md → DB/README.md
- `Horario del local (11–15:30, 20–03; mié y sáb cerrado)` --semantically_similar_to--> `Estado abierto/cerrado (se permite enviar cerrado)`  [INFERRED] [semantically similar]
  PRODUCT.md → specs/001-pedido-whatsapp/spec.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Patrones UX de cadenas adoptados** — specs_003_redesign_cadenas_spec_referentes_mcdonalds_bk, specs_003_redesign_cadenas_spec_agregado_rapido, specs_003_redesign_cadenas_spec_barra_ver_pedido, specs_003_redesign_cadenas_spec_hero_destacado, specs_005_pedido_por_pasos_spec_paso_como_lo_queres, design_north_star_mostrador_cadena [INFERRED 0.85]
- **Flujo de registro y confirmación de pedidos (spec 006)** — specs_006_backoffice_ventas_spec_registro_post_api_orders, specs_006_backoffice_ventas_spec_validacion_server_precios, specs_006_backoffice_ventas_spec_client_ref_idempotencia, specs_006_backoffice_ventas_spec_create_order_fn, specs_006_backoffice_ventas_spec_admin_pedidos, db_readme_estados_pedido, db_readme_caja [INFERRED 0.85]
- **Capas de seguridad del admin** — specs_006_backoffice_ventas_spec_defensa_en_capas, specs_006_backoffice_ventas_spec_admin_login_supabase_auth, db_readme_querys_02_rls, db_readme_admins [INFERRED 0.85]
- **House burgers photographed from printed menu** — public_menu_big_beicon, public_menu_extrema, public_menu_kratos, public_menu_odisea, public_menu_toxica [INFERRED 0.75]

## Communities (27 total, 3 thin omitted)

### Community 0 - "Backoffice: páginas y vistas"
Cohesion: 0.07
Nodes (78): react, server-only, Customers(), CustomersPage(), SearchParams, Dashboard(), DashboardPage(), Orders() (+70 more)

### Community 1 - "Pedido: checkout y menú"
Cohesion: 0.06
Nodes (71): CheckoutForm(), Field(), invalid(), modes, payments, Props, Segmented(), ComandaPanel() (+63 more)

### Community 2 - "Página de pedido y comanda"
Cohesion: 0.07
Nodes (51): Home(), publicFile(), TicketPreview(), FriesIcon(), ModeStep(), options, Props, CardProps (+43 more)

### Community 3 - "Modelo de datos y caja"
Cohesion: 0.11
Nodes (23): DB README (Supabase), Tabla admins (1:1 auth.users), Caja (solo confirmados, con/sin envío), Tabla customers (por teléfono), Día comercial (corte 05:00 ART), Estados: pendiente → confirmado | cancelado, Tabla order_items (snapshot de producto), Tabla orders (+15 more)

### Community 4 - "Contrato de superficie y diseño"
Cohesion: 0.10
Nodes (21): Surface contract: pedido (/), Form: mostrador de cadena sobre mármol de barrio, Barra de pasos / Barra del paso, Tarjeta de producto con "+" de agregado rápido, Spec 003 — Redesign basado en cadenas, Agregado rápido desde la tarjeta, Barra fija "Ver pedido", Hero destacado desde src/data/menu.ts (hero) (+13 more)

### Community 5 - "Esquema SQL y triggers"
Cohesion: 0.12
Nodes (16): orders_before_insert, orders_before_update, orders_business_day_status_idx, orders_customer_idx, orders_status_created_idx, public.admins, public.customers, public.order_items (+8 more)

### Community 6 - "Producto y horarios"
Cohesion: 0.12
Nodes (14): Horario del local (11–15:30, 20–03; mié y sáb cerrado), Pago informado: efectivo o transferencia, Stack: Next.js + TS + Tailwind en Vercel, Usuarios: clientes desde WhatsApp, de noche y con apuro, Spec 001 — Pedido por WhatsApp, Formato del mensaje de WhatsApp (buildTicket), Checkout (modalidad, datos, pago) con validación, Comanda/carrito persistente en localStorage (+6 more)

### Community 7 - "Acciones del admin"
Cohesion: 0.18
Nodes (16): cancelOrder(), confirmOrder(), login(), LoginState, logout(), orderId(), reopenOrder(), updateOrder() (+8 more)

### Community 8 - "Tarjeta de pedido y acciones"
Cohesion: 0.18
Nodes (16): OrderActions(), Props, Submit(), dot, OrderCard(), StatusBadge(), PaperTicket(), formatTime() (+8 more)

### Community 9 - "Config TypeScript"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 10 - "Dependencias de desarrollo"
Cohesion: 0.15
Nodes (17): devDependencies, tailwindcss@^4, @tailwindcss/turbopack@^4, @types/node@^20, @types/react@^19, @types/react-dom@^19, typescript@^5, name (+9 more)

### Community 11 - "Sistema de diseño"
Cohesion: 0.18
Nodes (10): Own-world: Noche de local + papel térmico, DESIGN.md — Design System El Bocadillo, Tokens de color (ground, surface, raised, gold, paper), Comanda térmica (componente firma), Hojas (dialog nativo), Mármol placeholder de foto (vetas doradas por producto), Tipografía: Gloock, Archivo, Martian Mono, Brand commitments (logo, Instagram mármol dorado, voseo) (+2 more)

### Community 12 - "Config Next y layout del panel"
Cohesion: 0.23
Nodes (7): nextConfig, lucide-react, next, metadata, PanelLayout(), AdminNav(), items

### Community 13 - "README y puesta en marcha"
Cohesion: 0.20
Nodes (11): README El Bocadillo, Puesta en marcha del backoffice (Supabase + .env), Tabla: dónde se cambia cada cosa, .env.example (3 variables), graphify: GRAPH_REPORT.md y --update, Specs index (SDD), Roadmap, Editar menú/precios/stock desde el panel (+3 more)

### Community 14 - "Horarios del local"
Cohesion: 0.28
Nodes (8): clock(), DAY_NAMES, Interval, intervals, OPEN_DAYS, SHIFTS, storeStatus, weekMinutes()

### Community 15 - "Fotos de burgers"
Cohesion: 0.29
Nodes (8): Big Beicon burger photo, Menu burger product photography, Extrema burger photo, Kratos burger photo, Odisea burger photo, Promo 2 Cheese photo, Promo 4 Cheese photo, Toxica burger photo

### Community 16 - "Layout raíz y fuentes"
Cohesion: 0.25
Nodes (5): archivo, gloock, martian, metadata, viewport

### Community 17 - "Reglas del proyecto"
Cohesion: 0.33
Nodes (6): AGENTS.md Next.js agent rules, Next.js breaking changes warning, CLAUDE.md project rules, pnpm test && lint && typecheck before PR, Mobile first verification, Branch + PR workflow, never commit to main

### Community 18 - "Dependencias de runtime"
Cohesion: 0.29
Nodes (7): dependencies, lucide-react@^1.63.0, next@16.4.3, react@19.3.0, react-dom@19.3.0, server-only@^0.0.1, react-dom

### Community 19 - "API de pedidos"
Cohesion: 0.38
Nodes (5): @supabase/supabase-js@^2.121.0, @supabase/supabase-js, POST(), productsById, createServiceClient()

### Community 20 - "Scripts de pnpm"
Cohesion: 0.29
Nodes (7): scripts, build, dev, lint, start, test, typecheck

### Community 21 - "ESLint"
Cohesion: 0.33
Nodes (5): eslintConfig, eslint@^9, eslint-config-next@16.4.3, eslint, eslint-config-next

### Community 22 - "Proxy y sesión Supabase"
Cohesion: 0.40
Nodes (3): @supabase/ssr@^0.12.7, @supabase/ssr, config

### Community 24 - "Hojas (dialog)"
Cohesion: 0.67
Nodes (3): CloseButton(), Sheet(), SheetProps

## Knowledge Gaps
- **28 isolated node(s):** `Next.js breaking changes warning`, `Mobile first verification`, `Hojas (dialog nativo)`, `Usuarios: clientes desde WhatsApp, de noche y con apuro`, `Stack: Next.js + TS + Tailwind en Vercel` (+23 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 155 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `CLAUDE.md project rules` connect `Reglas del proyecto` to `Pedido: checkout y menú`, `Sistema de diseño`, `Producto y horarios`?**
  _High betweenness centrality (0.349) - this node is a cross-community bridge._
- **What connects `Next.js breaking changes warning`, `Mobile first verification`, `Hojas (dialog nativo)` to the rest of the system?**
  _28 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Backoffice: páginas y vistas` be split into smaller, more focused modules?**
  _Cohesion score 0.07366735300846489 - nodes in this community are weakly interconnected._
- **Why does `buildTicket()` connect `Pedido: checkout y menú` to `Backoffice: páginas y vistas`, `Reglas del proyecto`, `Página de pedido y comanda`?**
  _High betweenness centrality (0.346) - this node is a cross-community bridge._
- **Should `Pedido: checkout y menú` be split into smaller, more focused modules?**
  _Cohesion score 0.0560875512995896 - nodes in this community are weakly interconnected._
- **Why does `DESIGN.md — Design System El Bocadillo` connect `Sistema de diseño` to `Reglas del proyecto`, `Modelo de datos y caja`, `Contrato de superficie y diseño`, `README y puesta en marcha`?**
  _High betweenness centrality (0.195) - this node is a cross-community bridge._
- **Should `Página de pedido y comanda` be split into smaller, more focused modules?**
  _Cohesion score 0.0662004662004662 - nodes in this community are weakly interconnected._