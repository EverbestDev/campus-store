import "server-only";
import { randomUUID } from "node:crypto";
import { findProduct } from "@/features/catalogue/queries";
import { captureTransaction } from "@/features/gateway/transactions";
import { one, run, transaction } from "@/lib/db";
import { naira } from "@/lib/money";
import type { Cart, Product } from "@/lib/types";
import { CheckoutError } from "./errors";
import { verifyPayment } from "./verify-payment";

type PaymentChoice = { method: "wallet" } | { method: "card"; reference: string };
type OrderRequest = {
  userId: number;
  cart: Cart;
  token: string;
  expectedTotal: number;
  payment: PaymentChoice;
};
type ReservedItem = { product: Product; quantity: number };

export function placeOrder({ userId, cart, token, expectedTotal, payment }: OrderRequest): number {
  return transaction(() => {
    const existingId = findOrderByToken(userId, token);
    if (existingId) return existingId;

    const items = Object.entries(cart).map(([id, quantity]) => reserveStock(Number(id), quantity));
    if (items.length === 0) throw new CheckoutError("Your cart is empty.");

    const total = items.reduce((sum, { product, quantity }) => sum + product.price_kobo * quantity, 0);
    if (total !== expectedTotal) {
      throw new CheckoutError(`The total is now ${naira(total)}. Check your order and pay again.`);
    }

    const reference =
      payment.method === "card" ? chargeCard(userId, payment.reference, total) : chargeWallet(userId, total);
    const orderId = recordOrder(userId, token, total, items);
    run(
      "INSERT INTO payments (order_id, reference, method, amount_kobo, status) VALUES (?, ?, ?, ?, 'pending')",
      orderId, reference, payment.method, total,
    );
    verifyPayment(reference);
    return orderId;
  });
}

export function findOrderByToken(userId: number, token: string): number | undefined {
  return one<{ id: number }>("SELECT id FROM orders WHERE user_id = ? AND checkout_token = ?", userId, token)?.id;
}

function reserveStock(productId: number, quantity: number): ReservedItem {
  const product = findProduct(productId);
  const { changes } = run(
    "UPDATE products SET stock = stock - ? WHERE id = ? AND active = 1 AND stock >= ?",
    quantity, productId, quantity,
  );
  if (product && changes === 1) return { product, quantity };

  const name = product?.name ?? "That product";
  const left = product?.active ? product.stock : 0;
  throw new CheckoutError(
    left === 0
      ? `${name} is out of stock. You have not been charged.`
      : `Only ${left} of ${name} left. You have not been charged.`,
  );
}

function chargeWallet(userId: number, amount: number): string {
  const { changes } = run(
    "UPDATE users SET balance_kobo = balance_kobo - ? WHERE id = ? AND balance_kobo >= ?",
    amount, userId, amount,
  );
  if (changes === 0) throw new CheckoutError("Payment declined: your wallet balance is too low.");

  const reference = `PAY-${randomUUID()}`;
  run(
    "INSERT INTO wallet_transactions (user_id, amount_kobo, reference) VALUES (?, ?, ?)",
    userId, -amount, reference,
  );
  return reference;
}

function chargeCard(userId: number, reference: string, amount: number): string {
  if (!captureTransaction(reference, userId, amount)) {
    throw new CheckoutError("The card payment was not approved. You have not been charged.");
  }
  return reference;
}

function recordOrder(userId: number, token: string, total: number, items: ReservedItem[]): number {
  const { id: orderId } = run(
    "INSERT INTO orders (user_id, total_kobo, checkout_token) VALUES (?, ?, ?)",
    userId, total, token,
  );
  for (const { product, quantity } of items) {
    run(
      `INSERT INTO order_items (order_id, product_id, product_name, unit_price_kobo, quantity)
       VALUES (?, ?, ?, ?, ?)`,
      orderId, product.id, product.name, product.price_kobo, quantity,
    );
  }
  return orderId;
}
