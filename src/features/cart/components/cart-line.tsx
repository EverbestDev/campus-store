import Link from "next/link";
import { Thumb } from "@/components/ui/photo";
import { naira } from "@/lib/money";
import type { Product } from "@/lib/types";
import { QuantityControl } from "./quantity-control";

export function CartLine({ product, quantity }: { product: Product; quantity: number }) {
  return (
    <li className="flex flex-wrap items-center gap-3 border-b border-line px-3 py-2 last:border-0">
      <Thumb src={product.image} />
      <div className="min-w-32 flex-1">
        <Link href={`/products/${product.id}`} className="font-semibold hover:text-brand">{product.name}</Link>
        <p className="tabular text-muted">{naira(product.price_kobo)} each</p>
        {quantity > product.stock && (
          <p className="font-semibold text-red-700">
            {product.stock === 0 ? "Out of stock. Remove it to continue." : `Only ${product.stock} left. Reduce the quantity.`}
          </p>
        )}
      </div>
      <QuantityControl product={product} quantity={quantity} />
      <span className="tabular ml-auto min-w-20 text-right font-bold">{naira(product.price_kobo * quantity)}</span>
    </li>
  );
}
