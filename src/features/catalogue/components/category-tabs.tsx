import Link from "next/link";
import { CATEGORIES } from "@/lib/constants";

export function CategoryTabs({ selected }: { selected: string }) {
  const tabs = [
    { label: "All", value: "", href: "/" },
    ...CATEGORIES.map((name) => ({ label: name, value: name, href: `/?category=${name}` })),
  ];
  return (
    <nav aria-label="Categories" className="mb-3 flex items-center gap-1 overflow-x-auto [scrollbar-width:none]">
      {tabs.map(({ label, value, href }) => (
        <Link
          key={label}
          href={href}
          aria-current={value === selected ? "page" : undefined}
          className={`rounded-md px-2.5 py-1.5 font-semibold whitespace-nowrap ${
            value === selected ? "bg-brand text-white" : "text-muted hover:bg-brand-soft hover:text-brand"
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
