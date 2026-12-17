import Link from "next/link";
import { Photo } from "@/components/ui/photo";
import { StockLabel } from "@/components/ui/stock-label";
import { AddToCart } from "@/features/cart/components/add-to-cart";
import { naira } from "@/lib/money";
import type { Product } from "@/lib/types";

type Props = { product: Product; canBuy: boolean; priority: boolean };

export function ProductCard({ product, canBuy, priority }: Props) {
  return (
    <li className="panel flex flex-col overflow-hidden">
      <Link href={`/products/${product.id}`} className="group flex-1 pb-2">
        <Photo
          src={product.image}
          alt={product.name}
          priority={priority}
          sizes="(min-width: 1024px) 250px, (min-width: 640px) 33vw, 50vw"
        />
        <div className="px-2.5 pt-2">
          <h2 className="leading-snug font-semibold group-hover:text-brand">{product.name}</h2>
          <p className="flex flex-wrap items-baseline justify-between gap-x-2">
            <span className="tabular text-base font-bold">{naira(product.price_kobo)}</span>
            <StockLabel stock={product.stock} />
          </p>
        </div>
      </Link>
      {canBuy && (
        <div className="px-2.5 pb-2.5">
          <AddToCart productId={product.id} stock={product.stock} />
        </div>
      )}
    </li>
  );
}
