"use client";

import { Alert } from "@/components/ui/alert";

export default function ErrorPage() {
  return (
    <div className="mx-auto max-w-md space-y-3">
      <Alert kind="error">Something went wrong. If you were paying, check your orders before trying again.</Alert>
      <button className="btn" onClick={() => location.reload()}>Reload page</button>
    </div>
  );
}
