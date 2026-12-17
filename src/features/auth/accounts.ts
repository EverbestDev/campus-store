import "server-only";
import { randomUUID } from "node:crypto";
import { STARTING_BALANCE_KOBO } from "@/lib/constants";
import { one, run, transaction } from "@/lib/db";
import type { User } from "@/lib/types";
import { hashPassword, verifyPassword } from "./password";

const unknownUserHash = hashPassword(randomUUID());

export async function findUserByCredentials(email: string, password: string): Promise<User | null> {
  const user = one<User & { password_hash: string }>("SELECT * FROM users WHERE email = ?", email);
  const matches = await verifyPassword(password, user?.password_hash ?? (await unknownUserHash));
  return user && matches ? user : null;
}

export async function createCustomer(name: string, email: string, password: string): Promise<number | null> {
  const passwordHash = await hashPassword(password);
  return transaction(() => {
    if (one("SELECT 1 FROM users WHERE email = ?", email)) return null;
    const { id } = run(
      "INSERT INTO users (name, email, password_hash, balance_kobo) VALUES (?, ?, ?, ?)",
      name, email, passwordHash, STARTING_BALANCE_KOBO,
    );
    run(
      "INSERT INTO wallet_transactions (user_id, amount_kobo, reference) VALUES (?, ?, ?)",
      id, STARTING_BALANCE_KOBO, `WELCOME-${id}`,
    );
    return id;
  });
}
