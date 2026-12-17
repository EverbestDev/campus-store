import { Receipt } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { Thumb } from "@/components/ui/photo";
import { requireCustomer } from "@/features/auth/current-user";
import { listCustomerOrders } from "@/features/orders/queries";
import { naira } from "@/lib/money";

export const metadata = { title: "Your orders" };

export default async function OrdersPage() {
  const user = await requireCustomer();
  const orders = listCustomerOrders(user.id);
  if (orders.length === 0) {
    return <EmptyState icon={Receipt} title="You have no orders yet" href="/" action="Browse products" />;
  }

  return (
    <section className="panel mx-auto max-w-4xl">
      <h1 className="panel-title">Your orders</h1>
      <ul>
        {orders.map((order) => (
          <li key={order.id} className="border-b border-line last:border-0">
            <Link href={`/orders/${order.id}`} className="flex items-center gap-3 px-3 py-2 hover:bg-canvas">
              <Thumb src={order.image} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">Order #{order.id}</p>
                <p className="truncate text-muted">{order.summary}</p>
              </div>
              <div className="tabular text-right">
                <p className="font-bold">{naira(order.total_kobo)}</p>
                <p className="text-xs text-muted">{order.created_at.slice(0, 16)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
