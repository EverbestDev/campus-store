import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { getUser } from "@/features/auth/current-user";
import { getCartSummary } from "@/features/cart/cart";
import { CartLine } from "@/features/cart/components/cart-line";
import { naira } from "@/lib/money";

export const metadata = { title: "Cart" };

export default async function CartPage() {
  const user = await getUser();
  const { lines, units, total, hasShortage } = await getCartSummary();
  if (lines.length === 0) {
    return <EmptyState icon={ShoppingCart} title="Your cart is empty" href="/" action="Browse products" />;
  }

  return (
    <div className="mx-auto grid max-w-5xl items-start gap-3 lg:grid-cols-[1fr_300px]">
      <section className="panel">
        <h1 className="panel-title">Your cart</h1>
        <ul>
          {lines.map(({ product, quantity }) => (
            <CartLine key={product.id} product={product} quantity={quantity} />
          ))}
        </ul>
      </section>
      <aside className="panel space-y-3 p-3">
        <p className="flex justify-between text-base font-bold">
          <span>Total ({units} {units === 1 ? "item" : "items"})</span>
          <span className="tabular">{naira(total)}</span>
        </p>
        {hasShortage ? (
          <Alert kind="error">Some items are no longer available in this quantity.</Alert>
        ) : (
          <Link href={user ? "/checkout" : "/login"} className="btn w-full">
            {user ? "Go to checkout" : "Log in to check out"}
          </Link>
        )}
        <Link href="/" className="btn-quiet w-full">Continue shopping</Link>
      </aside>
    </div>
  );
}
