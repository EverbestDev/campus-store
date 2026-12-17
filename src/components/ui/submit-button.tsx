"use client";

import { LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

type Props = { children: ReactNode; className?: string; disabled?: boolean; label?: string };

export function SubmitButton({ children, className = "btn", disabled, label }: Props) {
  const { pending } = useFormStatus();
  return (
    <button className={className} disabled={disabled || pending} aria-label={label} title={label}>
      {pending ? <LoaderCircle size={16} className="animate-spin" aria-label="Please wait" /> : children}
    </button>
  );
}
