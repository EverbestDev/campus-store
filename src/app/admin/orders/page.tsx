import { ClipboardList } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { AutoRefresh } from "@/features/admin/components/auto-refresh";
import { requireAdmin } from "@/features/auth/current-user";
import { listAllOrders } from "@/features/orders/queries";
import { naira } from "@/lib/money";

export const metadata = { title: "All orders" };

export default async function AdminOrdersPage() {
  await requireAdmin();
  const orders = listAllOrders();
  const sales = orders.reduce((sum, order) => sum + order.total_kobo, 0);

  return (
    <>
      <AutoRefresh seconds={5} />
      {orders.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No orders yet" href="/admin" action="Manage products" />
      ) : (
        <section className="panel overflow-hidden">
          <div className="panel-title">
            <h1>Orders ({orders.length})</h1>
            <p className="tabular">{naira(sales)} sold</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="table-head">
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Payment</th>
                  <th>Placed</th>
                  <th className="text-right!">Total</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="table-row">
                    <td>
                      <Link href={`/orders/${order.id}`} className="font-semibold text-brand underline">#{order.id}</Link>
                    </td>
                    <td>{order.customer}</td>
                    <td className="min-w-48">{order.summary}</td>
                    <td className="font-semibold text-emerald-700 capitalize">{order.method}, {order.status}</td>
                    <td className="whitespace-nowrap text-muted">{order.created_at}</td>
                    <td className="text-right font-bold">{naira(order.total_kobo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}
