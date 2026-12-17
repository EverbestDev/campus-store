export type TestCard = {
  number: string;
  brand: string;
  outcome: string;
  declineReason?: string;
};

export const TEST_EXPIRY = "12/30";
export const TEST_CVV = "123";

export const TEST_CARDS: TestCard[] = [
  { number: "4242424242424242", brand: "Visa", outcome: "Approved" },
  { number: "5555555555554444", brand: "Mastercard", outcome: "Approved" },
  {
    number: "4000000000009995",
    brand: "Visa",
    outcome: "Insufficient funds",
    declineReason: "Your bank declined this payment: insufficient funds.",
  },
  {
    number: "4000000000000002",
    brand: "Visa",
    outcome: "Declined",
    declineReason: "Your bank declined this card. Try another card.",
  },
];

export function formatCardNumber(input: string): string {
  return input.replace(/\D/g, "").slice(0, 16).replace(/(.{4})(?=.)/g, "$1 ");
}

export function formatExpiry(input: string): string {
  const digits = input.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
}
