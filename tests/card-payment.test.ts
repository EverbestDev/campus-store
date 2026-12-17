import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { Browser } from "./support/browser.ts";
import { STARTING_BALANCE, TestStore } from "./support/store.ts";

const APPROVED = "4242424242424242";
const NO_FUNDS = "4000000000009995";
const UNKNOWN = "4111111111111111";

let store: TestStore;

before(async () => {
  store = await TestStore.start(2);
});
after(() => store.stop());

async function startPayment(email: string, productId: number, instance = 0) {
  const browser = new Browser(store.urls[instance]);
  await browser.register(email);
  await browser.addToCart(productId);
  return { browser, path: await browser.openCardPayment() };
}

function field(path: string, column: "status" | "otp" | "card_last4") {
  return store.value(
    `SELECT ${column} FROM gateway_transactions WHERE reference = ?`,
    path.replace("/pay/", ""),
  );
}

test("an approved card and correct code create one verified order", async () => {
  const productId = store.addProduct(5);
  const { browser, path } = await startPayment("card@test.ng", productId);
  await browser.submitCard(path, APPROVED);
  assert.equal(store.unitsSold(productId), 0);

  const confirm = await browser.openForm(path, "otp");
  const otp = String(field(path, "otp"));
  const [first, second] = await Promise.all([confirm({ otp }), confirm({ otp })]);
  assert.match(first.location, /\/orders\/\d+/);
  assert.equal(first.location, second.location);
  assert.equal(store.unitsSold(productId), 1);
  assert.equal(field(path, "status"), "captured");
  assert.equal(store.balance("card@test.ng"), STARTING_BALANCE);
  const receipt = await browser.request(new URL(first.location, browser.baseUrl).pathname);
  assert.match(receipt.html, /Visa ending 4242/);
});

test("two card payments for one unit: one is captured, one is voided", async () => {
  const productId = store.addProduct(1);
  const buyers = [
    await startPayment("race0@test.ng", productId, 0),
    await startPayment("race1@test.ng", productId, 1),
  ];
  const confirmations = [];
  for (const { browser, path } of buyers) {
    await browser.submitCard(path, APPROVED);
    const confirm = await browser.openForm(path, "otp");
    const otp = String(field(path, "otp"));
    confirmations.push(() => confirm({ otp }));
  }
  const pages = await Promise.all(confirmations.map((confirm) => confirm()));
  assert.equal(pages.filter((page) => page.location.includes("/orders/")).length, 1);
  assert.equal(pages.filter((page) => page.html.includes("is out of stock. You have not been charged.")).length, 1);
  assert.deepEqual(buyers.map(({ path }) => field(path, "status")).sort(), ["captured", "voided"]);
  assert.equal(store.stock(productId), 0);
});

test("declined and unknown cards are refused and not stored", async () => {
  const { browser, path } = await startPayment("declined@test.ng", store.addProduct(5));
  assert.match((await browser.submitCard(path, NO_FUNDS)).html, /insufficient funds/);
  assert.match((await browser.submitCard(path, UNKNOWN)).html, /never a real card/);
  assert.equal(field(path, "status"), "created");
  assert.equal(field(path, "card_last4"), null);
});

test("three wrong codes cancel the payment", async () => {
  const productId = store.addProduct(5);
  const { browser, path } = await startPayment("guess@test.ng", productId);
  await browser.submitCard(path, APPROVED);
  const confirm = await browser.openForm(path, "otp");
  const wrong = field(path, "otp") === "000000" ? "111111" : "000000";
  for (let i = 0; i < 3; i++) await confirm({ otp: wrong });
  assert.equal(field(path, "status"), "voided");
  assert.equal(store.unitsSold(productId), 0);
});

test("changing the cart after starting a payment cancels it", async () => {
  const productId = store.addProduct(5);
  const { browser, path } = await startPayment("switch@test.ng", productId);
  await browser.submitCard(path, APPROVED);
  await browser.addToCart(productId);
  const confirm = await browser.openForm(path, "otp");
  assert.match((await confirm({ otp: String(field(path, "otp")) })).html, /The total is now/);
  assert.equal(field(path, "status"), "voided");
  assert.equal(store.stock(productId), 5);
});

test("a customer cannot open another customer's payment", async () => {
  const { path } = await startPayment("payer@test.ng", store.addProduct(5));
  const other = new Browser(store.urls[0]);
  await other.register("snoop@test.ng");
  assert.doesNotMatch((await other.request(path)).html, /Test mode/);
});
