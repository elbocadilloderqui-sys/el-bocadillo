-- El Bocadillo · 04 · Alta del administrador
-- Spec: specs/006-backoffice-ventas/spec.md
-- Ejecutar en el SQL Editor de Supabase, en orden: 01 → 02 → 03 → 04.

-- Paso 1 (en el panel de Supabase, no acá):
--   Authentication → Users → Add user → Create new user
--   Email y contraseña del dueño, con "Auto Confirm User" tildado.
--
-- Paso 2 (recomendado): Authentication → Sign In / Providers → Email
--   Desactivar "Allow new users to sign up". Aunque alguien se registre no vería
--   nada (no está en admins), pero así nadie puede crear cuentas.
--
-- Paso 3: reemplazar el email y ejecutar.
insert into public.admins (user_id, email)
select id, email
from auth.users
where email = 'CAMBIAR-POR-EL-EMAIL-DEL-ADMIN@ejemplo.com'
on conflict (user_id) do nothing;

-- Verificación: tiene que devolver una fila.
select a.email, a.created_at from public.admins a;

-- Para quitar a un admin:
-- delete from public.admins where email = '...';
