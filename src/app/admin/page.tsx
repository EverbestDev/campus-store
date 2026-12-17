import { Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { Thumb } from "@/components/ui/photo";
import { StockLabel } from "@/components/ui/stock-label";
import { requireAdmin } from "@/features/auth/current-user";
import { listAllProducts } from "@/features/catalogue/queries";
import { naira } from "@/lib/money";

export const metadata = { title: "Manage products" };

export default async function AdminProductsPage() {
  await requireAdmin();
  const products = listAllProducts();

  return (
    <section className="panel overflow-hidden">
      <div className="panel-title">
        <h1>Products ({products.length})</h1>
        <Link href="/admin/products/new" className="btn text-sm"><Plus size={16} aria-hidden /> Add product</Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="table-head">
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th className="text-right!">Price</th>
              <th>Stock</th>
              <th><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className={`table-row ${product.active ? "" : "opacity-60"}`}>
                <td>
                  <div className="flex min-w-44 items-center gap-3">
                    <Thumb src={product.image} />
                    <span className="font-semibold">{product.name}{!product.active && " (hidden)"}</span>
                  </div>
                </td>
                <td className="text-muted">{product.category}</td>
                <td className="text-right font-semibold">{naira(product.price_kobo)}</td>
                <td><StockLabel stock={product.stock} /></td>
                <td className="text-right">
                  <Link href={`/admin/products/${product.id}`} className="btn-quiet" aria-label={`Edit ${product.name}`}>
                    <Pencil size={14} aria-hidden /> Edit
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
