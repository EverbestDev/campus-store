"use client";

import { Check, ShoppingCart } from "lucide-react";
import { useActionState } from "react";
import { SubmitButton } from "@/components/ui/submit-button";
import { addToCart } from "../actions";

export function AddToCart({ productId, stock }: { productId: number; stock: number }) {
  const [state, action] = useActionState(addToCart, {});
  const Icon = state.success ? Check : ShoppingCart;
  const label = stock === 0 ? "Sold out" : (state.error ?? state.success ?? "Add to cart");
  return (
    <form action={action}>
      <input type="hidden" name="productId" value={productId} />
      <SubmitButton className="btn w-full" disabled={stock === 0}>
        <Icon size={16} aria-hidden />
        <span aria-live="polite">{label}</span>
      </SubmitButton>
    </form>
  );
}
