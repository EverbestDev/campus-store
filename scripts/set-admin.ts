import { ADMIN_EMAIL, seed } from "../database/seed.ts";
import { hashPassword } from "../src/features/auth/password.ts";
import { run } from "../src/lib/db.ts";

const password = process.argv[2] ?? "";

if (password.length < 8) {
  console.error("Usage: pnpm set-admin <new-password>   (at least 8 characters)");
  process.exit(1);
}

await seed();
run("UPDATE users SET password_hash = ? WHERE email = ?", await hashPassword(password), ADMIN_EMAIL);
console.log(`Password changed for ${ADMIN_EMAIL}`);
