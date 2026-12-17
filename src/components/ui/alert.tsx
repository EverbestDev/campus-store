import { CircleAlert, CircleCheck } from "lucide-react";
import type { ReactNode } from "react";

const STYLES = {
  error: { icon: CircleAlert, role: "alert", className: "border-red-200 bg-red-50 text-red-800" },
  success: { icon: CircleCheck, role: "status", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
};

export function Alert({ kind, children }: { kind: keyof typeof STYLES; children: ReactNode }) {
  const { icon: Icon, role, className } = STYLES[kind];
  return (
    <p role={role} className={`flex items-start gap-2 rounded-md border px-3 py-2 font-medium ${className}`}>
      <Icon size={18} className="shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
