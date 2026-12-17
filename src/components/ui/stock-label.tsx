const LOW_STOCK = 5;

function describe(stock: number): { text: string; color: string } {
  if (stock === 0) return { text: "Out of stock", color: "text-red-700" };
  if (stock === 1) return { text: "Last one", color: "text-amber-700" };
  if (stock <= LOW_STOCK) return { text: `Only ${stock} left`, color: "text-amber-700" };
  return { text: `${stock} in stock`, color: "text-emerald-700" };
}

export function StockLabel({ stock }: { stock: number }) {
  const { text, color } = describe(stock);
  return <span className={`text-xs font-semibold whitespace-nowrap ${color}`}>{text}</span>;
}
