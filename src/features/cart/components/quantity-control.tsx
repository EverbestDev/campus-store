"use client";

import { Minus, Plus, Trash2, type LucideIcon } from "lucide-react";
import { SubmitButton } from "@/components/ui/submit-button";
import { MAX_PER_LINE } from "@/lib/constants";
import type { Product } from "@/lib/types";
import { setQuantity } from "../actions";

type ButtonProps = {
  productId: number;
  quantity: number;
  label: string;
  icon: LucideIcon;
  disabled?: boolean;
};

function QuantityButton({ productId, quantity, label, icon: Icon, disabled }: ButtonProps) {
  return (
    <form action={setQuantity}>
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="quantity" value={quantity} />
      <SubmitButton className="btn-quiet size-8! px-0!" disabled={disabled} label={label}>
        <Icon size={14} aria-hidden />
      </SubmitButton>
    </form>
  );
}

export function QuantityControl({ product, quantity }: { product: Product; quantity: number }) {
  const atLimit = quantity >= Math.min(product.stock, MAX_PER_LINE);
  return (
    <div className="flex items-center gap-1">
      <QuantityButton productId={product.id} quantity={quantity - 1} label={`Remove one ${product.name}`} icon={Minus} />
      <span className="tabular w-7 text-center font-semibold">{quantity}</span>
      <QuantityButton productId={product.id} quantity={quantity + 1} label={`Add one ${product.name}`} icon={Plus} disabled={atLimit} />
      <QuantityButton productId={product.id} quantity={0} label={`Remove ${product.name} from cart`} icon={Trash2} />
    </div>
  );
}
