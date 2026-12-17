import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import type { GatewayTransaction } from "../transactions";
import { CardForm } from "./card-form";
import { OtpForm } from "./otp-form";

export function PaymentStep({ transaction }: { transaction: GatewayTransaction }) {
  const { reference, amount_kobo: amount, status, otp } = transaction;
  if (status === "voided") {
    return (
      <div className="space-y-3 p-4">
        <Alert kind="error">{transaction.failure_reason ?? "This payment was cancelled."}</Alert>
        <Link href="/cart" className="btn w-full">Return to cart</Link>
      </div>
    );
  }
  if (status === "created") return <CardForm reference={reference} amount={amount} />;
  const card = `${transaction.card_brand} ending ${transaction.card_last4}`;
  return <OtpForm reference={reference} amount={amount} card={card} otp={otp ?? ""} />;
}
