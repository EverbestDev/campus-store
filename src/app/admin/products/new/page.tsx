import { ProductForm } from "@/features/admin/components/product-form";
import { requireAdmin } from "@/features/auth/current-user";

export const metadata = { title: "Add product" };

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-2 text-base font-bold">Add product</h1>
      <ProductForm />
    </div>
  );
}
