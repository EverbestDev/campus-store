export function naira(kobo: number): string {
  return "₦" + (kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: kobo % 100 ? 2 : 0 });
}

export function parseNaira(input: string): number | null {
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(input)) return null;
  return Math.round(Number(input) * 100);
}
