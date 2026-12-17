import assert from "node:assert/strict";

type Page = { status: number; location: string; html: string };
type Submit = (values?: Record<string, string | File>, headers?: Record<string, string>) => Promise<Page>;

function decode(text: string): string {
  return text
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");
}

export class Browser {
  cookie = "";
  readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async request(path: string, init: RequestInit = {}): Promise<Page> {
    const response = await fetch(this.baseUrl + path, {
      ...init,
      redirect: "manual",
      headers: { cookie: this.cookie, origin: this.baseUrl, ...(init.headers as Record<string, string>) },
    });
    for (const cookie of response.headers.getSetCookie()) this.cookie = cookie.split(";")[0];
    return {
      status: response.status,
      location: response.headers.get("location") ?? "",
      html: await response.text(),
    };
  }

  async openForm(path: string, fieldName: string): Promise<Submit> {
    const { html } = await this.request(path);
    const forms = [...html.matchAll(/<form[\s\S]*?<\/form>/g)].map(([form]) => form);
    const form = forms.find((candidate) => candidate.includes(`name="${fieldName}"`));
    assert.ok(form, `No form with field ${fieldName} on ${path}`);

    const data = new FormData();
    for (const [input] of form.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
      const name = /name="([^"]*)"/.exec(input)?.[1] ?? "";
      const value = /value="([^"]*)"/.exec(input)?.[1] ?? "";
      data.set(decode(name), decode(value));
    }
    return (values = {}, headers = {}) => {
      for (const [name, value] of Object.entries(values)) data.set(name, value);
      return this.request(path, { method: "POST", body: data, headers });
    };
  }

  async register(email: string) {
    const submit = await this.openForm("/register", "password");
    const page = await submit({ name: "Test Customer", email, password: "password123" });
    assert.equal(page.status, 303);
  }

  async login(email: string, password: string): Promise<Page> {
    const submit = await this.openForm("/login", "password");
    return submit({ email, password });
  }

  async addToCart(productId: number) {
    const submit = await this.openForm(`/products/${productId}`, "productId");
    await submit();
  }

  async openCheckout(method: "wallet" | "card" = "wallet"): Promise<Submit> {
    const submit = await this.openForm("/checkout", "token");
    return (values, headers) => submit({ method, ...values }, headers);
  }

  async openCardPayment(): Promise<string> {
    const start = await this.openCheckout("card");
    return new URL((await start()).location, this.baseUrl).pathname;
  }

  async submitCard(path: string, number: string): Promise<Page> {
    const submit = await this.openForm(path, "cvv");
    return submit({ number, expiry: "12/30", cvv: "123" });
  }
}
