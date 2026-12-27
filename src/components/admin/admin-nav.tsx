"use client";

import { ChartColumn, LayoutDashboard, ReceiptText, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Inicio", icon: LayoutDashboard },
  { href: "/admin/pedidos", label: "Pedidos", icon: ReceiptText },
  { href: "/admin/reportes", label: "Reportes", icon: ChartColumn },
  { href: "/admin/clientes", label: "Clientes", icon: Users },
] as const;

/** Barra inferior fija en el celular; en desktop, pestañas en el encabezado. */
export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Backoffice"
      className="fixed inset-x-0 bottom-0 z-30 bg-surface pb-[env(safe-area-inset-bottom)] sm:static sm:bg-transparent sm:pb-0"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-4 sm:flex sm:max-w-none sm:gap-1">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-semibold transition sm:min-h-11 sm:flex-row sm:gap-2 sm:rounded-full sm:px-4 sm:text-sm ${
                  active ? "text-gold sm:bg-gold sm:text-on-gold" : "text-muted hover:text-text sm:hover:bg-surface"
                }`}
              >
                <Icon className="size-5 sm:size-4" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
