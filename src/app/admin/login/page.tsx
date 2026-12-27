import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Entrar · El Bocadillo",
  robots: { index: false, follow: false },
};

type Search = Promise<Record<string, string | string[] | undefined>>;

const notices: Record<string, string> = {
  config: "Falta conectar la base de datos: completá el .env con los datos de Supabase.",
  permiso: "Esta cuenta no tiene acceso al panel. Entrá con la cuenta del administrador.",
};

export default function LoginPage({ searchParams }: { searchParams: Search }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-4 py-10">
      <p className="font-display text-[2.6rem] leading-[0.95] text-gold">El Bocadillo</p>
      <h1 className="mt-3 text-lg font-semibold">Panel de ventas</h1>
      <p className="mt-1 text-sm text-muted">Pedidos, caja del día y clientes.</p>
      <Suspense>
        <Notice searchParams={searchParams} />
      </Suspense>
      <LoginForm />
    </main>
  );
}

async function Notice({ searchParams }: { searchParams: Search }) {
  const { error } = await searchParams;
  const text = typeof error === "string" ? notices[error] : undefined;
  if (!text) return null;
  return (
    <p role="alert" className="mt-6 rounded-[10px] bg-raised px-4 py-3 text-sm">
      {text}
    </p>
  );
}
