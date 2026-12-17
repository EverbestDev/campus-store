import "server-only";
import { randomInt, randomUUID } from "node:crypto";
import { one, run } from "@/lib/db";
import type { TestCard } from "./test-cards";

export type GatewayTransaction = {
  reference: string;
  user_id: number;
  checkout_token: string;
  amount_kobo: number;
  status: "created" | "otp_required" | "authorized" | "captured" | "voided";
  card_brand: string | null;
  card_last4: string | null;
  otp: string | null;
  otp_attempts: number;
  failure_reason: string | null;
  expires_at: number;
};

const LIFETIME_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 3;

export function createTransaction(userId: number, checkoutToken: string, amount: number): string {
  const reference = `CARD-${randomUUID()}`;
  run(
    `INSERT INTO gateway_transactions (reference, user_id, checkout_token, amount_kobo, expires_at)
     VALUES (?, ?, ?, ?, ?)`,
    reference, userId, checkoutToken, amount, Date.now() + LIFETIME_MS,
  );
  return reference;
}

export function findTransaction(reference: string, userId: number): GatewayTransaction | undefined {
  const find = () =>
    one<GatewayTransaction>(
      "SELECT * FROM gateway_transactions WHERE reference = ? AND user_id = ?",
      reference, userId,
    );
  const transaction = find();
  const isOpen = transaction && !["captured", "voided"].includes(transaction.status);
  if (!isOpen || transaction.expires_at > Date.now()) return transaction;
  voidTransaction(reference, "This payment expired. You have not been charged.");
  return find();
}

export function requestOtp(reference: string, card: TestCard) {
  const otp = String(randomInt(1_000_000)).padStart(6, "0");
  run(
    `UPDATE gateway_transactions
     SET status = 'otp_required', card_brand = ?, card_last4 = ?, otp = ?
     WHERE reference = ? AND status = 'created'`,
    card.brand, card.number.slice(-4), otp, reference,
  );
}

export function authorizeWithOtp(transaction: GatewayTransaction, otp: string): string | null {
  const { reference } = transaction;
  if (otp === transaction.otp) {
    run(
      "UPDATE gateway_transactions SET status = 'authorized' WHERE reference = ? AND status = 'otp_required'",
      reference,
    );
    return null;
  }
  const attemptsLeft = MAX_OTP_ATTEMPTS - transaction.otp_attempts - 1;
  if (attemptsLeft <= 0) {
    voidTransaction(reference, "Too many wrong codes. You have not been charged.");
    return "Too many wrong codes.";
  }
  run("UPDATE gateway_transactions SET otp_attempts = otp_attempts + 1 WHERE reference = ?", reference);
  return `Wrong code. ${attemptsLeft} ${attemptsLeft === 1 ? "try" : "tries"} left.`;
}

export function captureTransaction(reference: string, userId: number, amount: number): boolean {
  const { changes } = run(
    `UPDATE gateway_transactions SET status = 'captured', otp = NULL
     WHERE reference = ? AND user_id = ? AND amount_kobo = ? AND status = 'authorized'`,
    reference, userId, amount,
  );
  return changes === 1;
}

export function voidTransaction(reference: string, reason: string) {
  run(
    `UPDATE gateway_transactions SET status = 'voided', failure_reason = ?, otp = NULL
     WHERE reference = ? AND status <> 'captured'`,
    reason, reference,
  );
}
