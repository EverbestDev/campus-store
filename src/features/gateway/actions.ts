"use server";

import { setTimeout as delay } from "node:timers/promises";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCustomer } from "@/features/auth/current-user";
import { clearCart, getCart } from "@/features/cart/cart";
import { CheckoutError } from "@/features/checkout/errors";
import { findOrderByToken, placeOrder } from "@/features/checkout/place-order";
import { textField } from "@/lib/form-data";
import type { FormState } from "@/lib/types";
import { validateCard } from "./card-input";
import { authorizeWithOtp, findTransaction, requestOtp, voidTransaction } from "./transactions";

const BANK_RESPONSE_MS = 900;

export async function submitCard(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireCustomer();
  const reference = textField(form, "reference");
  const result = validateCard({
    number: textField(form, "number"),
    expiry: textField(form, "expiry"),
    cvv: textField(form, "cvv"),
  });
  if ("error" in result) return { error: result.error };

  await delay(BANK_RESPONSE_MS);
  if (findTransaction(reference, user.id)?.status === "created") {
    if (result.card.declineReason) return { error: result.card.declineReason };
    requestOtp(reference, result.card);
  }
  revalidatePath("/", "layout");
  return {};
}

export async function confirmOtp(_: FormState, form: FormData): Promise<FormState> {
  const user = await requireCustomer();
  const cart = await getCart();
  const reference = textField(form, "reference");
  const transaction = findTransaction(reference, user.id);
  if (!transaction) return { error: "This payment was not found." };

  if (transaction.status === "captured") {
    redirect(`/orders/${findOrderByToken(user.id, transaction.checkout_token)}?paid=1`);
  }
  if (transaction.status === "otp_required") {
    const error = authorizeWithOtp(transaction, textField(form, "otp"));
    if (error) {
      revalidatePath("/", "layout");
      return { error };
    }
  }

  let orderId: number;
  try {
    orderId = placeOrder({
      userId: user.id,
      cart,
      token: transaction.checkout_token,
      expectedTotal: transaction.amount_kobo,
      payment: { method: "card", reference },
    });
  } catch (error) {
    if (!(error instanceof CheckoutError)) throw error;
    voidTransaction(reference, error.message);
    revalidatePath("/", "layout");
    return { error: error.message };
  }

  await clearCart();
  revalidatePath("/", "layout");
  redirect(`/orders/${orderId}?paid=1`);
}
