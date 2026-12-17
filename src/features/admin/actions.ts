"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/current-user";
import { run } from "@/lib/db";
import { parseWholeNumber, textField } from "@/lib/form-data";
import type { FormState } from "@/lib/types";
import { savePhoto } from "./photo-storage";
import { readProductValues, validateProduct } from "./product-input";

const MAX_PHOTO_BYTES = 3 * 1024 * 1024;

async function storePhoto(form: FormData): Promise<{ image: string } | { error: string }> {
  const photo = form.get("photo");
  if (!(photo instanceof File) || photo.size === 0) return { image: "" };
  if (photo.size > MAX_PHOTO_BYTES) return { error: "Use a photo smaller than 3MB." };
  const image = savePhoto(Buffer.from(await photo.arrayBuffer()));
  return image ? { image } : { error: "Use a JPG, PNG or WebP photo." };
}

export async function saveProduct(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = parseWholeNumber(textField(form, "id"));
  const values = readProductValues(form);

  const product = validateProduct(values);
  if ("error" in product) return { error: product.error, values };
  const photo = await storePhoto(form);
  if ("error" in photo) return { error: photo.error, values };

  const { name, description, category, priceKobo, stock, active } = product;
  if (id === null) {
    run(
      `INSERT INTO products (name, description, category, image, price_kobo, stock)
       VALUES (?, ?, ?, ?, ?, ?)`,
      name, description, category, photo.image, priceKobo, stock,
    );
  } else {
    run(
      `UPDATE products
       SET name = ?, description = ?, category = ?, price_kobo = ?, stock = ?, active = ?,
           image = COALESCE(NULLIF(?, ''), image)
       WHERE id = ?`,
      name, description, category, priceKobo, stock, active, photo.image, id,
    );
  }
  revalidatePath("/", "layout");
  redirect("/admin");
}
