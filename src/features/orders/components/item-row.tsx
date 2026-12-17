import { Thumb } from "@/components/ui/photo";
import { naira } from "@/lib/money";

type Props = { image: string; name: string; quantity: number; unitPrice: number };

export function ItemRow({ image, name, quantity, unitPrice }: Props) {
  return (
    <li className="flex items-center gap-3 border-b border-line px-3 py-2 last:border-0">
      <Thumb src={image} />
      <div className="flex-1">
        <p className="font-semibold">{name}</p>
        <p className="tabular text-muted">{quantity} × {naira(unitPrice)}</p>
      </div>
      <span className="tabular font-bold">{naira(unitPrice * quantity)}</span>
    </li>
  );
}
