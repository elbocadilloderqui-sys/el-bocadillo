import { LogOut } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { RefreshButton } from "@/components/admin/refresh-button";
import { logout } from "../actions";

export const metadata: Metadata = {
  title: "Ventas · El Bocadillo",
  robots: { index: false, follow: false },
};

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh pb-28 sm:pb-16">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 pt-4 sm:px-6 sm:pt-6">
        <Link href="/admin" className="flex shrink-0 items-baseline gap-2">
          <span className="font-display text-2xl leading-none text-gold">El Bocadillo</span>
          <span className="text-sm font-semibold text-muted">Ventas</span>
        </Link>
        <AdminNav />
        <div className="flex shrink-0 items-center">
          <RefreshButton />
          <form action={logout}>
            <button
              type="submit"
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-muted transition hover:bg-surface hover:text-text"
            >
              <LogOut className="size-4" aria-hidden />
              Salir
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10">{children}</main>
    </div>
  );
}
