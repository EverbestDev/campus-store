import { notFound } from "next/navigation";
import { ProductForm } from "@/features/admin/components/product-form";
import { requireAdmin } from "@/features/auth/current-user";
import { findProduct } from "@/features/catalogue/queries";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const product = findProduct(id);
  if (!product) notFound();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-base font-bold">Edit {product.name}</h1>
      <ProductForm product={product} />
    </div>
  );
}
