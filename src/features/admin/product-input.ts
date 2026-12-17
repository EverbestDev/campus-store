import { CATEGORIES } from "@/lib/constants";
import { parseWholeNumber, textField } from "@/lib/form-data";
import { parseNaira } from "@/lib/money";

const FIELDS = ["name", "description", "category", "price", "stock", "active"] as const;

export type ProductValues = Record<(typeof FIELDS)[number], string>;
export type ProductInput = {
  name: string;
  description: string;
  category: string;
  priceKobo: number;
  stock: number;
  active: number;
};

export function readProductValues(form: FormData): ProductValues {
  return Object.fromEntries(FIELDS.map((name) => [name, textField(form, name)])) as ProductValues;
}

export function validateProduct(values: ProductValues): ProductInput | { error: string } {
  const { name, description, category } = values;
  const priceKobo = parseNaira(values.price);
  const stock = parseWholeNumber(values.stock);

  if (!name || name.length > 80) return { error: "Enter a product name (up to 80 characters)." };
  if (description.length > 200) return { error: "Keep the description under 200 characters." };
  if (!CATEGORIES.some((option) => option === category)) return { error: "Choose a category." };
  if (!priceKobo) return { error: "Enter a price above zero, for example 1500." };
  if (stock === null || stock > 100_000) return { error: "Enter stock as a whole number, 0 or more." };
  return { name, description, category, priceKobo, stock, active: values.active ? 1 : 0 };
}
