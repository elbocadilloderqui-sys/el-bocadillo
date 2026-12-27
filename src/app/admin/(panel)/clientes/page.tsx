import { Suspense } from "react";
import { LoadingPage } from "@/components/admin/ui";
import { CustomersView } from "@/components/admin/views/customers";
import { requireAdmin } from "@/lib/admin/auth";
import { listLeads } from "@/lib/admin/queries";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function CustomersPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<LoadingPage label="Cargando clientes" />}>
      <Customers searchParams={searchParams} />
    </Suspense>
  );
}

async function Customers({ searchParams }: { searchParams: SearchParams }) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.slice(0, 60) : "";
  const leads = await listLeads(supabase, q);
  return <CustomersView q={q} leads={leads} />;
}
