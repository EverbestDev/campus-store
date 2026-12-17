import "server-only";
import { all, one, run } from "@/lib/db";
import { createSession, currentSession } from "@/lib/session";
import type { Cart, Product } from "@/lib/types";

export async function getCart(): Promise<Cart> {
  const session = await currentSession();
  return session ? JSON.parse(session.cart) : {};
}

export async function updateCart(change: (cart: Cart) => void) {
  const session = await currentSession();
  const idHash = session?.id_hash ?? (await createSession(null, {}));
  const stored = one<{ cart: string }>("SELECT cart FROM sessions WHERE id_hash = ?", idHash);
  const cart: Cart = stored ? JSON.parse(stored.cart) : {};
  change(cart);
  run("UPDATE sessions SET cart = ? WHERE id_hash = ?", JSON.stringify(cart), idHash);
}

export async function clearCart() {
  await updateCart((cart) => {
    for (const id of Object.keys(cart)) delete cart[id];
  });
}

export async function getCartSummary() {
  const cart = await getCart();
  const products = all<Product>(
    "SELECT * FROM products WHERE active = 1 AND id IN (SELECT value FROM json_each(?))",
    JSON.stringify(Object.keys(cart).map(Number)),
  );
  const lines = products.map((product) => ({ product, quantity: cart[product.id] }));
  return {
    lines,
    units: lines.reduce((sum, line) => sum + line.quantity, 0),
    total: lines.reduce((sum, line) => sum + line.product.price_kobo * line.quantity, 0),
    hasShortage: lines.some((line) => line.quantity > line.product.stock),
  };
}
