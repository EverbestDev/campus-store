import "server-only";
import { one, run } from "@/lib/db";

type PaymentRecord = {
  method: string;
  paid: number;
  items: number;
  debited: number | null;
  captured: number | null;
  balance: number;
  ledger: number;
};

function isSettled({ method, paid, items, debited, captured, balance, ledger }: PaymentRecord): boolean {
  const received = method === "card" ? captured : debited;
  return paid === items && paid === received && balance === ledger;
}

export function verifyPayment(reference: string) {
  const record = one<PaymentRecord>(
    `SELECT p.method,
            p.amount_kobo AS paid,
            (SELECT SUM(unit_price_kobo * quantity) FROM order_items WHERE order_id = o.id) AS items,
            (SELECT -amount_kobo FROM wallet_transactions WHERE reference = p.reference) AS debited,
            (SELECT amount_kobo FROM gateway_transactions
             WHERE reference = p.reference AND user_id = o.user_id AND status = 'captured') AS captured,
            u.balance_kobo AS balance,
            (SELECT SUM(amount_kobo) FROM wallet_transactions WHERE user_id = u.id) AS ledger
     FROM payments p
     JOIN orders o ON o.id = p.order_id
     JOIN users u ON u.id = o.user_id
     WHERE p.reference = ?`,
    reference,
  );
  if (!record || !isSettled(record)) throw new Error(`Payment ${reference} failed verification`);
  run("UPDATE payments SET status = 'verified' WHERE reference = ?", reference);
}
