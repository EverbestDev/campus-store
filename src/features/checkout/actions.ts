"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCustomer } from "@/features/auth/current-user";
import { clearCart, getCart, getCartSummary } from "@/features/cart/cart";
import { createTransaction } from "@/features/gateway/transactions";
import { parseWholeNumber, textField } from "@/lib/form-data";
import type { FormState } from "@/lib/types";
import { CheckoutError } from "./errors";
import { placeOrder } from "./place-order";

const TOKEN_PATTERN = /^[0-9a-f-]{36}$/;

async function startCardPayment(userId: number, token: string, expectedTotal: number): Promise<FormState> {
  const { total, hasShortage } = await getCartSummary();
  if (total === 0 || hasShortage || total !== expectedTotal) {
    revalidatePath("/", "layout");
    return { error: "Your cart, its prices or its stock changed. Check your order and try again." };
  }
  redirect(`/pay/${createTransaction(userId, token, total)}`);
}

export async function checkout(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireCustomer();
  const token = textField(form, "token");
  const expectedTotal = parseWholeNumber(textField(form, "total"));
  if (!TOKEN_PATTERN.test(token) || expectedTotal === null) {
    return { error: "This checkout page is not valid. Return to your cart and try again." };
  }

  const method = textField(form, "method");
  if (method === "card") return startCardPayment(user.id, token, expectedTotal);
  if (method !== "wallet") return { error: "Choose how you want to pay." };

  let orderId: number;
  try {
    orderId = placeOrder({ userId: user.id, cart: await getCart(), token, expectedTotal, payment: { method } });
  } catch (error) {
    if (!(error instanceof CheckoutError)) throw error;
    revalidatePath("/", "layout");
    return { error: error.message };
  }

  await clearCart();
  revalidatePath("/", "layout");
  redirect(`/orders/${orderId}?paid=1`);
}
