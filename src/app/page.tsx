import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { getUser } from "@/features/auth/current-user";
import { CategoryTabs } from "@/features/catalogue/components/category-tabs";
import { ProductCard } from "@/features/catalogue/components/product-card";
import { searchProducts } from "@/features/catalogue/queries";
import { CATEGORIES } from "@/lib/constants";

const FIRST_ROW = 5;

export default async function CataloguePage({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const category = CATEGORIES.find((name) => name === params.category) ?? "";
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 60) : "";
  const user = await getUser();
  const products = searchProducts(category, search);

  return (
    <>
      <h1 className="sr-only">Products</h1>
      <CategoryTabs selected={category} />
      {search && <p className="mb-3 text-muted">{products.length} found for &ldquo;{search}&rdquo;</p>}
      {products.length === 0 ? (
        <EmptyState icon={SearchX} title="No products found" href="/" action="Show all products" />
      ) : (
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
          {products.map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              canBuy={user?.role !== "admin"}
              priority={index < FIRST_ROW}
            />
          ))}
        </ul>
      )}
    </>
  );
}
