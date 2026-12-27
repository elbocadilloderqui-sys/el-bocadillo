# Base de datos (Supabase)

Spec: [`specs/006-backoffice-ventas/spec.md`](../specs/006-backoffice-ventas/spec.md).

## Empezar de 0

1. Crear el proyecto en Supabase (región São Paulo, la más cercana).
2. En **SQL Editor**, ejecutar en orden:
   1. `Querys/01_schema.sql`: tablas, tipos, relaciones, día comercial.
   2. `Querys/02_rls.sql`: seguridad (RLS) y permisos.
   3. `Querys/03_funciones_y_reportes.sql`: alta de pedidos y reportes.
   4. `Querys/04_admin.sql`: alta del administrador (leer los pasos del archivo).
3. Copiar `.env.example` a `.env.local` y completar con **Project Settings → API Keys**.

`Querys/00_reset_PELIGRO.sql` borra todo el backoffice para volver a empezar. No se puede deshacer.

## Modelo

```
auth.users ──1:1── admins

customers ──1:N── orders ──1:N── order_items
 (por teléfono)    (estado,        (foto del producto
                    envío, pago,    al momento del pedido)
                    día comercial)
```

- **Día comercial**: corta a las 05:00 hora de Argentina. Un pedido del 28/12 a las 04:59 cuenta para el 27/12.
- **Caja**: solo pedidos `confirmado`. Se muestra con envío (`total`) y sin envío (`subtotal`).
- **Estados**: `pendiente` → `confirmado` | `cancelado`. Se pueden revertir a mano desde el panel.
