import { formatCardNumber, TEST_CARDS } from "../test-cards";

export function TestCardList({ onSelect }: { onSelect: (number: string) => void }) {
  return (
    <section className="border-t border-line pt-3">
      <h2 className="mb-1.5 text-xs font-semibold text-muted">Test cards (tap one to fill the form)</h2>
      <ul className="grid gap-1.5">
        {TEST_CARDS.map(({ number, brand, outcome, declineReason }) => (
          <li key={number}>
            <button
              type="button"
              onClick={() => onSelect(number)}
              className="flex w-full items-center justify-between gap-2 rounded-md border border-line px-2.5 py-1.5 hover:border-brand"
            >
              <span className="tabular">{brand} {formatCardNumber(number)}</span>
              <span className={`text-xs font-semibold ${declineReason ? "text-red-700" : "text-emerald-700"}`}>
                {outcome}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
