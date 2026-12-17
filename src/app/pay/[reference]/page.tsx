import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireCustomer } from "@/features/auth/current-user";
import { findOrderByToken } from "@/features/checkout/place-order";
import { PaymentStep } from "@/features/gateway/components/payment-step";
import { findTransaction } from "@/features/gateway/transactions";
import { naira } from "@/lib/money";

export const metadata = { title: "Card payment" };

export default async function PaymentPage({ params }: PageProps<"/pay/[reference]">) {
  const user = await requireCustomer();
  const { reference } = await params;
  const transaction = findTransaction(reference, user.id);
  if (!transaction) notFound();
  if (transaction.status === "captured") {
    redirect(`/orders/${findOrderByToken(user.id, transaction.checkout_token)}`);
  }

  return (
    <div className="mx-auto max-w-md space-y-2">
      <section className="panel overflow-hidden">
        <div className="flex items-start justify-between gap-3 border-b border-line p-4">
          <div className="min-w-0">
            <h1 className="flex items-center gap-1.5 font-bold">
              <ShieldCheck size={17} className="text-brand" aria-hidden /> Card payment
              <span className="rounded bg-amber-100 px-1.5 text-xs font-semibold text-amber-900">Test mode</span>
            </h1>
            <p className="truncate text-muted">{user.email}</p>
          </div>
          <p className="tabular text-xl font-bold">{naira(transaction.amount_kobo)}</p>
        </div>
        <PaymentStep transaction={transaction} />
      </section>
      {transaction.status !== "voided" && (
        <Link href="/checkout" className="block text-center font-semibold text-muted hover:text-brand">
          Cancel and return to checkout
        </Link>
      )}
    </div>
  );
}
