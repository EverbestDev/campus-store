"use client";

import { useActionState, useState } from "react";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { naira } from "@/lib/money";
import { submitCard } from "../actions";
import { formatCardNumber, formatExpiry, TEST_CVV, TEST_EXPIRY } from "../test-cards";
import { TestCardList } from "./test-card-list";

const EMPTY_CARD = { number: "", expiry: "", cvv: "" };

export function CardForm({ reference, amount }: { reference: string; amount: number }) {
  const [state, action] = useActionState(submitCard, {});
  const [card, setCard] = useState(EMPTY_CARD);
  const update = (change: Partial<typeof EMPTY_CARD>) => setCard((current) => ({ ...current, ...change }));

  return (
    <div className="space-y-3 p-4">
      <form action={action} className="grid grid-cols-2 gap-3">
        {state.error && <div className="col-span-full"><Alert kind="error">{state.error}</Alert></div>}
        <input type="hidden" name="reference" value={reference} />
        <label className="col-span-full">
          <span className="label">Card number</span>
          <input
            name="number"
            className="field tabular"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0000 0000 0000 0000"
            required
            value={card.number}
            onChange={(event) => update({ number: formatCardNumber(event.target.value) })}
          />
        </label>
        <label>
          <span className="label">Expiry</span>
          <input
            name="expiry"
            className="field tabular"
            inputMode="numeric"
            autoComplete="off"
            placeholder="MM/YY"
            required
            value={card.expiry}
            onChange={(event) => update({ expiry: formatExpiry(event.target.value) })}
          />
        </label>
        <label>
          <span className="label">CVV</span>
          <input
            name="cvv"
            className="field tabular"
            inputMode="numeric"
            autoComplete="off"
            placeholder="000"
            maxLength={3}
            required
            value={card.cvv}
            onChange={(event) => update({ cvv: event.target.value.replace(/\D/g, "") })}
          />
        </label>
        <SubmitButton className="btn col-span-full h-10">Pay {naira(amount)}</SubmitButton>
      </form>
      <TestCardList
        onSelect={(number) => setCard({ number: formatCardNumber(number), expiry: TEST_EXPIRY, cvv: TEST_CVV })}
      />
    </div>
  );
}
