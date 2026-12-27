import { formatMoney } from "@/lib/order/pricing";
import type { TopProduct } from "@/lib/admin/queries";

/** Ranking de productos: cantidad vendida, con barra relativa al primero. */
export function TopProducts({ products, empty }: { products: TopProduct[]; empty: string }) {
  if (!products.length) return <p className="rounded-[16px] bg-surface px-5 py-6 text-sm text-muted">{empty}</p>;
  const max = products[0].qty;
  return (
    <ol className="space-y-1">
      {products.map((product, i) => (
        <li key={product.product_id} className="grid grid-cols-[1.75rem_1fr_auto] items-center gap-x-3 rounded-[10px] px-1 py-2.5">
          <span className="tabular text-sm font-semibold text-muted">{i + 1}</span>
          <div className="min-w-0">
            <p className="truncate font-semibold">{product.product_name}</p>
            <div className="mt-1.5 h-1.5 rounded-full bg-raised" aria-hidden>
              <div className="h-full rounded-full bg-gold/60" style={{ width: `${max ? (product.qty / max) * 100 : 0}%` }} />
            </div>
          </div>
          <div className="text-right">
            <p className="tabular font-semibold">× {product.qty}</p>
            <p className="tabular text-xs text-muted">{formatMoney(product.revenue)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
