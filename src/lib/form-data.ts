export function textField(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export function passwordField(form: FormData): string {
  const value = form.get("password");
  return typeof value === "string" ? value : "";
}

export function parseWholeNumber(input: string): number | null {
  return /^\d{1,12}$/.test(input) ? Number(input) : null;
}
