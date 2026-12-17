"use client";

import { MessageSquareText } from "lucide-react";
import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { naira } from "@/lib/money";
import { confirmOtp } from "../actions";

type Props = { reference: string; amount: number; card: string; otp: string };

export function OtpForm({ reference, amount, card, otp }: Props) {
  const [state, action] = useActionState(confirmOtp, {});
  return (
    <div className="space-y-3 p-4">
      <div className="flex gap-2.5 rounded-md bg-brand-soft p-3">
        <MessageSquareText size={18} className="shrink-0 text-brand" aria-hidden />
        <p>
          <span className="block text-xs font-semibold text-muted">Simulated text message from your bank</span>
          Use <strong className="tabular">{otp}</strong> to approve {naira(amount)} on {card}.
        </p>
      </div>
      <form action={action} className="space-y-3">
        {state.error && <Alert kind="error">{state.error}</Alert>}
        <input type="hidden" name="reference" value={reference} />
        <label className="block">
          <span className="label">Enter the 6-digit code</span>
          <input
            name="otp"
            className="field tabular h-11! text-center text-xl! tracking-[0.4em]"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
          />
        </label>
        <SubmitButton className="btn h-10 w-full">Confirm payment</SubmitButton>
      </form>
    </div>
  );
}
