import { TEST_CARDS, type TestCard } from "./test-cards";

type CardInput = { number: string; expiry: string; cvv: string };

function isExpired(expiry: string): boolean {
  const [month, year] = expiry.split("/").map(Number);
  return new Date(2000 + year, month, 1).getTime() <= Date.now();
}

export function validateCard({ number, expiry, cvv }: CardInput): { card: TestCard } | { error: string } {
  const card = TEST_CARDS.find((candidate) => candidate.number === number.replace(/\s/g, ""));
  if (!card) return { error: "This is a test payment. Use one of the test cards below, never a real card." };
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) return { error: "Enter the expiry date as MM/YY." };
  if (isExpired(expiry)) return { error: "This card has expired." };
  if (!/^\d{3}$/.test(cvv)) return { error: "Enter the 3-digit CVV." };
  return { card };
}
