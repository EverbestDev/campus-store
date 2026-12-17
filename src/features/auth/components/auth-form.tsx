"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Alert } from "@/components/ui/alert";
import { SubmitButton } from "@/components/ui/submit-button";
import { STARTING_BALANCE_KOBO } from "@/lib/constants";
import { naira } from "@/lib/money";
import { login, register } from "../actions";

export function LoginForm() {
  const [state, action] = useActionState(login, {});
  return (
    <form action={action} className="panel mx-auto mt-4 w-full max-w-sm space-y-3 p-5">
      <h1 className="text-lg font-bold">Log in</h1>
      {state.error && <Alert kind="error">{state.error}</Alert>}
      <EmailField value={state.values?.email} />
      <label className="block">
        <span className="label">Password</span>
        <input name="password" type="password" className="field" autoComplete="current-password" required />
      </label>
      <SubmitButton className="btn w-full">Log in</SubmitButton>
      <SwitchLink question="New here?" href="/register" label="Create an account" />
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(register, {});
  return (
    <form action={action} className="panel mx-auto mt-4 w-full max-w-sm space-y-3 p-5">
      <div>
        <h1 className="text-lg font-bold">Create your account</h1>
        <p className="text-muted">You start with {naira(STARTING_BALANCE_KOBO)} of test money in your wallet.</p>
      </div>
      {state.error && <Alert kind="error">{state.error}</Alert>}
      <label className="block">
        <span className="label">Name</span>
        <input name="name" className="field" autoComplete="name" maxLength={60} required defaultValue={state.values?.name} />
      </label>
      <EmailField value={state.values?.email} />
      <label className="block">
        <span className="label">Password (at least 8 characters)</span>
        <input name="password" type="password" className="field" autoComplete="new-password" minLength={8} required />
      </label>
      <p className="text-xs text-muted">This is a class project. Do not reuse a real password.</p>
      <SubmitButton className="btn w-full">Create account</SubmitButton>
      <SwitchLink question="Already registered?" href="/login" label="Log in" />
    </form>
  );
}

function EmailField({ value }: { value?: string }) {
  return (
    <label className="block">
      <span className="label">Email</span>
      <input name="email" type="email" className="field" autoComplete="email" required defaultValue={value} />
    </label>
  );
}

function SwitchLink({ question, href, label }: { question: string; href: string; label: string }) {
  return (
    <p className="text-center text-muted">
      {question}{" "}
      <Link href={href} className="font-semibold text-brand underline">{label}</Link>
    </p>
  );
}
