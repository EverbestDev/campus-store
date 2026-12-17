import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Photo } from "@/components/ui/photo";
import { StockLabel } from "@/components/ui/stock-label";
import { getUser } from "@/features/auth/current-user";
import { AddToCart } from "@/features/cart/components/add-to-cart";
import { findActiveProduct } from "@/features/catalogue/queries";
import { naira } from "@/lib/money";

export default async function ProductPage({ params }: PageProps<"/products/[id]">) {
  const { id } = await params;
  const product = findActiveProduct(id);
  if (!product) notFound();
  const user = await getUser();

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/" className="mb-2 inline-flex items-center gap-1 font-semibold text-brand">
        <ArrowLeft size={16} aria-hidden /> All products
      </Link>
      <div className="panel grid overflow-hidden sm:grid-cols-2">
        <Photo src={product.image} alt={product.name} sizes="(min-width: 640px) 384px, 100vw" priority />
        <div className="space-y-3 p-4">
          <div>
            <p className="text-xs font-semibold text-muted">{product.category}</p>
            <h1 className="text-xl font-bold">{product.name}</h1>
          </div>
          <p>{product.description}</p>
          <p className="flex items-baseline gap-3">
            <span className="tabular text-2xl font-bold">{naira(product.price_kobo)}</span>
            <StockLabel stock={product.stock} />
          </p>
          {user?.role !== "admin" && <AddToCart productId={product.id} stock={product.stock} />}
        </div>
      </div>
    </div>
  );
}
