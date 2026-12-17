"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { passwordField, textField } from "@/lib/form-data";
import { createRateLimiter } from "@/lib/rate-limit";
import { endSession, startUserSession } from "@/lib/session";
import type { FormState } from "@/lib/types";
import { createCustomer, findUserByCredentials } from "./accounts";
import { clearFailures, isThrottled, recordFailure } from "./throttle";

const HOUR_MS = 60 * 60 * 1000;
const signUps = createRateLimiter(Number(process.env.SIGN_UPS_PER_HOUR ?? 10), HOUR_MS);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function deviceAddress(): Promise<string> {
  return (await headers()).get("x-forwarded-for") ?? "";
}

function validateRegistration(name: string, email: string, password: string): string | null {
  if (name.length < 2 || name.length > 60) return "Enter your name (2 to 60 characters).";
  if (email.length > 120 || !EMAIL_PATTERN.test(email)) return "Enter a valid email address.";
  if (password.length < 8 || password.length > 128) return "Use a password of 8 to 128 characters.";
  return null;
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const name = textField(form, "name");
  const email = textField(form, "email");
  const password = passwordField(form);
  const values = { name, email };

  const error = validateRegistration(name, email, password);
  if (error) return { error, values };

  if (!signUps.allow(await deviceAddress())) {
    return { error: "Too many new accounts from this device. Try again in an hour.", values };
  }

  const userId = await createCustomer(name, email, password);
  if (!userId) return { error: "That email already has an account. Log in instead.", values };

  await startUserSession(userId);
  revalidatePath("/", "layout");
  redirect("/");
}

export async function login(_: FormState, form: FormData): Promise<FormState> {
  const email = textField(form, "email");
  const password = passwordField(form).slice(0, 128);
  const throttleKey = `${await deviceAddress()}|${email.toLowerCase()}`;

  if (isThrottled(throttleKey)) {
    return { error: "Too many wrong attempts. Wait 5 minutes and try again.", values: { email } };
  }

  const user = await findUserByCredentials(email, password);
  if (!user) {
    recordFailure(throttleKey);
    return { error: "Wrong email or password.", values: { email } };
  }

  clearFailures(throttleKey);
  await startUserSession(user.id);
  revalidatePath("/", "layout");
  redirect(user.role === "admin" ? "/admin" : "/");
}

export async function logout() {
  await endSession();
  revalidatePath("/", "layout");
  redirect("/");
}
