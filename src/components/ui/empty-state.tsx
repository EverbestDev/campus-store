import type { LucideIcon } from "lucide-react";
import Link from "next/link";

type Props = { icon: LucideIcon; title: string; href: string; action: string };

export function EmptyState({ icon: Icon, title, href, action }: Props) {
  return (
    <div className="panel flex flex-col items-center gap-3 px-4 py-10">
      <Icon size={28} className="text-muted" aria-hidden />
      <p className="font-semibold">{title}</p>
      <Link href={href} className="btn">{action}</Link>
    </div>
  );
}
