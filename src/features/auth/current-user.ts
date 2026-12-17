import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { one } from "@/lib/db";
import { currentSession } from "@/lib/session";
import type { User } from "@/lib/types";

export const getUser = cache(async (): Promise<User | null> => {
  const session = await currentSession();
  if (!session?.user_id) return null;
  const user = one<User>("SELECT id, name, email, role, balance_kobo FROM users WHERE id = ?", session.user_id);
  return user ?? null;
});

export async function requireCustomer(): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/login");
  if (user.role === "admin") redirect("/admin");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await getUser();
  if (user?.role !== "admin") redirect("/login");
  return user;
}

export async function redirectIfLoggedIn() {
  const user = await getUser();
  if (user) redirect(user.role === "admin" ? "/admin" : "/");
}
