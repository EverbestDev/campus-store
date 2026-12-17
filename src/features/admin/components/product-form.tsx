"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { CATEGORIES } from "@/lib/constants";
import type { Product } from "@/lib/types";
import { saveProduct } from "../actions";

function initialValues(product?: Product): Record<string, string> {
  if (!product) return { category: CATEGORIES[0] };
  return {
    name: product.name,
    description: product.description,
    category: product.category,
    price: String(product.price_kobo / 100),
    stock: String(product.stock),
    active: product.active ? "1" : "",
  };
}

export function ProductForm({ product }: { product?: Product }) {
  const [state, action] = useActionState(saveProduct, {});
  const values = state.values ?? initialValues(product);
  const photoHint = product?.image ? "; leave empty to keep the current one" : "";
  return (
    <form action={action} className="panel grid max-w-2xl grid-cols-2 gap-3 p-4 sm:grid-cols-4">
      {state.error && <div className="col-span-full"><Alert kind="error">{state.error}</Alert></div>}
      {product && <input type="hidden" name="id" value={product.id} />}
      <label className="col-span-full">
        <span className="label">Name</span>
        <input name="name" className="field" required maxLength={80} defaultValue={values.name} />
      </label>
      <label className="col-span-full">
        <span className="label">Description</span>
        <input name="description" className="field" maxLength={200} defaultValue={values.description} />
      </label>
      <label className="col-span-full sm:col-span-2">
        <span className="label">Category</span>
        <select key={values.category} name="category" className="field" defaultValue={values.category}>
          {CATEGORIES.map((category) => <option key={category}>{category}</option>)}
        </select>
      </label>
      <label>
        <span className="label">Price (₦)</span>
        <input name="price" className="field" inputMode="decimal" required defaultValue={values.price} />
      </label>
      <label>
        <span className="label">Stock</span>
        <input name="stock" type="number" min={0} max={100000} className="field" required defaultValue={values.stock} />
      </label>
      <label className="col-span-full">
        <span className="label">Photo (JPG, PNG or WebP, up to 3MB{photoHint})</span>
        <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className="file-field" />
      </label>
      {product && (
        <label className="col-span-full flex items-center gap-2">
          <input name="active" type="checkbox" value="1" className="size-4 accent-brand" defaultChecked={Boolean(values.active)} />
          Show this product in the store
        </label>
      )}
      <div className="col-span-full flex gap-2">
        <SubmitButton>{product ? "Save changes" : "Add product"}</SubmitButton>
        <Link href="/admin" className="btn-quiet">Cancel</Link>
      </div>
    </form>
  );
}
