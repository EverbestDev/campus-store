import { BadgeCheck } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Alert } from "@/components/ui/alert";
import { getUser } from "@/features/auth/current-user";
import { ItemRow } from "@/features/orders/components/item-row";
import { findOrderForUser, listOrderItems } from "@/features/orders/queries";
import { naira } from "@/lib/money";

export const metadata = { title: "Order" };

export default async function OrderPage({ params, searchParams }: PageProps<"/orders/[id]">) {
  const user = await getUser();
  if (!user) redirect("/login");
  const { id } = await params;
  const { paid } = await searchParams;
  const order = findOrderForUser(id, user);
  if (!order) notFound();
  const items = listOrderItems(order.id);
  const isAdmin = user.role === "admin";

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      {paid && <Alert kind="success">Payment verified. Your order is confirmed.</Alert>}
      <section className="panel">
        <div className="panel-title">
          <h1>Order #{order.id}</h1>
          <span className="flex items-center gap-1 text-sm font-semibold text-emerald-700">
            <BadgeCheck size={16} aria-hidden /> Payment {order.status}
          </span>
        </div>
        <dl className="grid gap-x-4 gap-y-1 border-b border-line px-3 py-2 sm:grid-cols-[auto_1fr]">
          <dt className="text-muted">Customer</dt><dd>{order.customer} ({order.email})</dd>
          <dt className="text-muted">Placed</dt><dd className="tabular">{order.created_at}</dd>
          <dt className="text-muted">Paid with</dt><dd>{order.card ?? "Wallet"}</dd>
          <dt className="text-muted">Payment reference</dt><dd className="break-all">{order.reference}</dd>
        </dl>
        <ul>
          {items.map((item) => (
            <ItemRow
              key={item.product_id}
              image={item.image}
              name={item.product_name}
              quantity={item.quantity}
              unitPrice={item.unit_price_kobo}
            />
          ))}
        </ul>
        <p className="flex justify-between border-t border-line px-3 py-2 text-base font-bold">
          <span>Total paid</span><span className="tabular">{naira(order.total_kobo)}</span>
        </p>
      </section>
      <Link href={isAdmin ? "/admin/orders" : "/orders"} className="btn-quiet">
        {isAdmin ? "All orders" : "Your orders"}
      </Link>
    </div>
  );
}
