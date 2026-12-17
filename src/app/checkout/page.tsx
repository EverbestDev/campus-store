import { randomUUID } from "node:crypto";
import { ShoppingCart } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { requireCustomer } from "@/features/auth/current-user";
import { getCartSummary } from "@/features/cart/cart";
import { PayForm } from "@/features/checkout/components/pay-form";
import { ItemRow } from "@/features/orders/components/item-row";
import { naira } from "@/lib/money";

export const metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const user = await requireCustomer();
  const { lines, total } = await getCartSummary();
  if (lines.length === 0) {
    return <EmptyState icon={ShoppingCart} title="Your cart is empty" href="/" action="Browse products" />;
  }

  return (
    <div className="mx-auto grid max-w-4xl items-start gap-3 md:grid-cols-[1fr_320px]">
      <section className="panel">
        <h1 className="panel-title">Review your order</h1>
        <ul>
          {lines.map(({ product, quantity }) => (
            <ItemRow
              key={product.id}
              image={product.image}
              name={product.name}
              quantity={quantity}
              unitPrice={product.price_kobo}
            />
          ))}
        </ul>
      </section>
      <section className="panel space-y-3 p-3">
        <p className="flex justify-between text-base font-bold">
          <span>Total</span><span className="tabular">{naira(total)}</span>
        </p>
        <PayForm token={randomUUID()} total={total} balance={user.balance_kobo} />
      </section>
    </div>
  );
}
