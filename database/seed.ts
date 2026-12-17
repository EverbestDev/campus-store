import { randomBytes } from "node:crypto";
import { one, run } from "../src/lib/db.ts";
import { hashPassword } from "../src/features/auth/password.ts";

export const ADMIN_EMAIL = "admin@store.local";

const PRODUCTS: [string, string, string, string, number, number][] = [
  ["Black Hoodie", "Heavyweight cotton hoodie with a front pocket.", "Clothing", "hoodie", 12000, 1],
  ["Scientific Calculator", "Exam-approved calculator with 240 functions.", "Electronics", "calculator", 8500, 12],
  ["Navy Backpack", "Water-resistant, with a padded laptop sleeve.", "Accessories", "backpack", 18000, 7],
  ["10,000mAh Power Bank", "Slim metal case, USB-C in and out.", "Electronics", "powerbank", 15000, 8],
  ["Wired Earphones", "3.5mm jack, works with any phone or laptop.", "Electronics", "earphones", 2500, 30],
  ["Wireless Mouse", "Quiet buttons and a USB receiver.", "Electronics", "mouse", 6000, 15],
  ["64GB Flash Drive", "Fast USB 3.0 storage with a sliding cap.", "Electronics", "flash", 5500, 25],
  ["Python Programming Book", "Used copy in good condition.", "Books", "book", 6500, 3],
  ["Hardcover Notebook", "Cloth cover, 200 ruled pages, A5.", "Stationery", "notebook", 1800, 40],
  ["Grid Notebook", "Squared pages for graphs and sketches.", "Stationery", "graph", 1200, 35],
  ["Blue Ballpoint Pen", "Smooth medium tip with a cap.", "Stationery", "pens", 200, 99],
  ["White T-Shirt", "Plain round neck, 100% cotton.", "Clothing", "tshirt", 4500, 20],
  ["Steel Water Bottle", "750ml, keeps drinks cold all day.", "Accessories", "bottle", 7000, 10],
  ["Chin Chin, 500g", "Crunchy, lightly sweetened, freshly fried.", "Snacks", "chinchin", 1500, 45],
  ["Plantain Chips", "Ripe plantain, fried in small batches.", "Snacks", "chips", 500, 60],
];

export async function seed() {
  if (!one("SELECT 1 FROM users WHERE role = 'admin'")) {
    const password = process.env.ADMIN_PASSWORD ?? randomBytes(6).toString("base64url");
    run("INSERT INTO users (name, email, password_hash, role) VALUES ('Administrator', ?, ?, 'admin')",
      ADMIN_EMAIL, await hashPassword(password));
    console.log(`\nAdministrator created. Write this down, it is shown only once:
  email:    ${ADMIN_EMAIL}
  password: ${password}`);
  }
  if (!one("SELECT 1 FROM products")) {
    for (const [name, description, category, photo, naira, stock] of PRODUCTS) {
      run(`INSERT INTO products (name, description, category, image, price_kobo, stock)
           VALUES (?, ?, ?, ?, ?, ?)`, name, description, category, `/products/${photo}.jpg`, naira * 100, stock);
    }
  }
}
