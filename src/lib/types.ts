export type Product = {
  id: number;
  name: string;
  description: string;
  category: string;
  image: string;
  price_kobo: number;
  stock: number;
  active: number;
};

export type User = {
  id: number;
  name: string;
  email: string;
  role: "customer" | "admin";
  balance_kobo: number;
};

export type Order = {
  id: number;
  user_id: number;
  total_kobo: number;
  created_at: string;
};

export type Cart = Record<string, number>;

export type FormState = {
  error?: string;
  success?: string;
  values?: Record<string, string>;
};
