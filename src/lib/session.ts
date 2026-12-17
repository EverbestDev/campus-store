import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { one, run } from "./db";
import type { Cart } from "./types";

type Session = { id_hash: string; user_id: number | null; cart: string };

const isSecure = process.env.HTTPS === "true";
const COOKIE_NAME = isSecure ? "__Host-store_session" : "store_session";
const COOKIE_OPTIONS = { httpOnly: true, sameSite: "lax", secure: isSecure, path: "/" } as const;
const LIFETIME_MS = 8 * 60 * 60 * 1000;

const hashId = (id: string) => createHash("sha256").update(id).digest("hex");

export async function currentSession(): Promise<Session | undefined> {
  const id = (await cookies()).get(COOKIE_NAME)?.value;
  if (!id) return undefined;
  return one<Session>("SELECT * FROM sessions WHERE id_hash = ? AND expires_at > ?", hashId(id), Date.now());
}

export async function createSession(userId: number | null, cart: Cart): Promise<string> {
  const id = randomBytes(32).toString("hex");
  run("DELETE FROM sessions WHERE expires_at < ?", Date.now());
  run(
    "INSERT INTO sessions (id_hash, user_id, cart, expires_at) VALUES (?, ?, ?, ?)",
    hashId(id), userId, JSON.stringify(cart), Date.now() + LIFETIME_MS,
  );
  (await cookies()).set(COOKIE_NAME, id, { ...COOKIE_OPTIONS, maxAge: LIFETIME_MS / 1000 });
  return hashId(id);
}

export async function startUserSession(userId: number) {
  const previous = await currentSession();
  if (previous) run("DELETE FROM sessions WHERE id_hash = ?", previous.id_hash);
  await createSession(userId, previous ? JSON.parse(previous.cart) : {});
}

export async function endSession() {
  const session = await currentSession();
  if (session) run("DELETE FROM sessions WHERE id_hash = ?", session.id_hash);
  (await cookies()).set(COOKIE_NAME, "", { ...COOKIE_OPTIONS, maxAge: 0 });
}
