import "server-only";
import { all, one } from "@/lib/db";
import type { Product } from "@/lib/types";

export function searchProducts(category: string, search: string): Product[] {
  return all<Product>(
    `SELECT * FROM products
     WHERE active = 1
       AND (? = '' OR category = ?)
       AND (instr(lower(name), lower(?)) > 0 OR instr(lower(description), lower(?)) > 0)
     ORDER BY stock = 0, id`,
    category, category, search, search,
  );
}

export function findActiveProduct(id: string | number | null): Product | undefined {
  return one<Product>("SELECT * FROM products WHERE id = ? AND active = 1", id);
}

export function findProduct(id: string | number): Product | undefined {
  return one<Product>("SELECT * FROM products WHERE id = ?", id);
}

export function listAllProducts(): Product[] {
  return all<Product>("SELECT * FROM products ORDER BY active DESC, id DESC");
}
