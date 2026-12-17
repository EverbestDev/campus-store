import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { Browser } from "./support/browser.ts";
import { STARTING_BALANCE, TestStore } from "./support/store.ts";

let store: TestStore;

before(async () => {
  store = await TestStore.start(2);
});
after(() => store.stop());

async function customerWith(email: string, productId: number, instance = 0): Promise<Browser> {
  const browser = new Browser(store.urls[instance]);
  await browser.register(email);
  await browser.addToCart(productId);
  return browser;
}

async function assertNeverOversells(label: string, buyers: number, stock: number) {
  const productId = store.addProduct(stock);
  const emails = Array.from({ length: buyers }, (_, i) => `${label}${i}@test.ng`);
  const payments = [];
  for (const [i, email] of emails.entries()) {
    const browser = await customerWith(email, productId, i % store.urls.length);
    payments.push(await browser.openCheckout());
  }

  const pages = await Promise.all(payments.map((pay) => pay()));
  const accepted = pages.filter((page) => page.status === 303 && page.location.includes("/orders/"));
  const refused = pages.filter((page) => page.html.includes("is out of stock. You have not been charged."));
  const uncharged = emails.filter((email) => store.balance(email) === STARTING_BALANCE);

  assert.equal(accepted.length, stock);
  assert.equal(refused.length, buyers - stock);
  assert.equal(uncharged.length, buyers - stock);
  assert.equal(store.stock(productId), 0);
  assert.equal(store.unitsSold(productId), stock);
}

test("two buyers and one unit: exactly one order succeeds", () => assertNeverOversells("pair", 2, 1));

test("ten buyers and three units: exactly three orders succeed", () => assertNeverOversells("crowd", 10, 3));

test("submitting payment twice creates one order and one charge", async () => {
  const productId = store.addProduct(5);
  const browser = await customerWith("double@test.ng", productId);
  const pay = await browser.openCheckout();
  const [first, second] = await Promise.all([pay(), pay()]);
  assert.match(first.location, /\/orders\/\d+/);
  assert.equal(first.location, second.location);
  assert.equal(store.unitsSold(productId), 1);
  assert.equal(store.balance("double@test.ng"), STARTING_BALANCE - 100_000);
});

test("a low wallet balance declines payment and returns the stock", async () => {
  const productId = store.addProduct(5, 40_000);
  const browser = await customerWith("poor@test.ng", productId);
  const pay = await browser.openCheckout();
  store.execute("UPDATE users SET balance_kobo = 100 WHERE email = 'poor@test.ng'");
  assert.match((await pay()).html, /wallet balance is too low/);
  assert.equal(store.stock(productId), 5);
});

test("a payment that does not match the wallet ledger is rolled back", async () => {
  const productId = store.addProduct(5);
  const browser = await customerWith("ledger@test.ng", productId);
  const pay = await browser.openCheckout();
  store.execute("UPDATE users SET balance_kobo = 9000000 WHERE email = 'ledger@test.ng'");
  assert.equal((await pay()).status, 500);
  assert.equal(store.unitsSold(productId), 0);
  assert.equal(store.stock(productId), 5);
});

test("a tampered total is refused", async () => {
  const productId = store.addProduct(5);
  const browser = await customerWith("tamper@test.ng", productId);
  const pay = await browser.openCheckout();
  assert.match((await pay({ total: "1" })).html, /The total is now/);
  assert.equal(store.unitsSold(productId), 0);
});

test("a payment form sent from another website is refused", async () => {
  const productId = store.addProduct(5);
  const browser = await customerWith("victim@test.ng", productId);
  const pay = await browser.openCheckout();
  const page = await pay({}, { origin: "http://evil.example" });
  assert.notEqual(page.status, 303);
  assert.equal(store.unitsSold(productId), 0);
});
