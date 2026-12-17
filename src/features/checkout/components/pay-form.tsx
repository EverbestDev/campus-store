"use client";

import { CreditCard, Lock, Wallet } from "lucide-react";
import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { naira } from "@/lib/money";
import { checkout } from "../actions";

type Method = "card" | "wallet";
type Props = { token: string; total: number; balance: number };

export function PayForm({ token, total, balance }: Props) {
  const [state, action] = useActionState(checkout, {});
  const [method, setMethod] = useState<Method>("card");
  const canUseWallet = balance >= total;
  const options = [
    { value: "card" as const, icon: CreditCard, title: "Card", detail: "Confirm with a one-time code", enabled: true },
    {
      value: "wallet" as const,
      icon: Wallet,
      title: "Wallet",
      detail: canUseWallet ? `Balance ${naira(balance)}` : `Balance ${naira(balance)} is too low`,
      enabled: canUseWallet,
    },
  ];

  return (
    <form action={action} className="space-y-3">
      {state.error && <Alert kind="error">{state.error}</Alert>}
      <input type="hidden" name="token" value={token} />
      <input type="hidden" name="total" value={total} />
      <input type="hidden" name="method" value={method} />
      <div role="radiogroup" aria-label="Payment method" className="space-y-2">
        {options.map(({ value, icon: Icon, title, detail, enabled }) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={method === value}
            disabled={!enabled}
            onClick={() => setMethod(value)}
            className="flex w-full items-center gap-2.5 rounded-md border border-line px-3 py-2 text-left disabled:opacity-50 aria-checked:border-brand aria-checked:bg-brand-soft"
          >
            <Icon size={18} className="text-brand" aria-hidden />
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="block text-xs text-muted">{detail}</span>
            </span>
          </button>
        ))}
      </div>
      <SubmitButton className="btn h-10 w-full">
        <Lock size={15} aria-hidden /> {method === "card" ? "Continue to card payment" : `Pay ${naira(total)}`}
      </SubmitButton>
    </form>
  );
}
