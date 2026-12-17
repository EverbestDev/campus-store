"use server";

import { revalidatePath } from "next/cache";
import { findActiveProduct } from "@/features/catalogue/queries";
import { MAX_PER_LINE } from "@/lib/constants";
import { parseWholeNumber, textField } from "@/lib/form-data";
import type { FormState } from "@/lib/types";
import { updateCart } from "./cart";

export async function addToCart(_: FormState, form: FormData): Promise<FormState> {
  const product = findActiveProduct(parseWholeNumber(textField(form, "productId")));
  if (!product) return { error: "No longer available" };

  let result: FormState = {};
  await updateCart((cart) => {
    const wanted = (cart[product.id] ?? 0) + 1;
    if (wanted > Math.min(product.stock, MAX_PER_LINE)) {
      result = { error: product.stock === 0 ? "Out of stock" : `Only ${product.stock} in stock` };
      return;
    }
    cart[product.id] = wanted;
    result = { success: `${wanted} in cart` };
  });
  revalidatePath("/", "layout");
  return result;
}

export async function setQuantity(form: FormData) {
  const id = parseWholeNumber(textField(form, "productId"));
  const quantity = parseWholeNumber(textField(form, "quantity"));
  if (id === null || quantity === null) return;

  const stock = findActiveProduct(id)?.stock ?? 0;
  const allowed = Math.min(quantity, stock, MAX_PER_LINE);
  await updateCart((cart) => {
    if (!(id in cart)) return;
    if (allowed > 0) cart[id] = allowed;
    else delete cart[id];
  });
  revalidatePath("/", "layout");
}
