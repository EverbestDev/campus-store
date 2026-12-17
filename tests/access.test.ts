import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { Browser } from "./support/browser.ts";
import { ADMIN, TestStore } from "./support/store.ts";

let store: TestStore;

before(async () => {
  store = await TestStore.start(1);
});
after(() => store.stop());

const newBrowser = () => new Browser(store.urls[0]);

test("the cart survives login and the session id changes", async () => {
  const browser = newBrowser();
  await browser.addToCart(store.addProduct(5));
  const anonymousCookie = browser.cookie;
  await browser.register("shopper@test.ng");
  assert.notEqual(browser.cookie, anonymousCookie);
  assert.match((await browser.request("/cart")).html, /Test item/);
});

test("customers cannot open other customers' orders or admin pages", async () => {
  const owner = newBrowser();
  await owner.register("owner@test.ng");
  await owner.addToCart(store.addProduct(1));
  const pay = await owner.openCheckout();
  const orderPath = new URL((await pay()).location, owner.baseUrl).pathname;
  assert.match((await owner.request(orderPath)).html, /PAY-/);

  const other = newBrowser();
  await other.register("other@test.ng");
  assert.doesNotMatch((await other.request(orderPath)).html, /PAY-/);
  for (const path of ["/admin", "/admin/orders", "/admin/products/new", "/admin/products/1"]) {
    assert.match((await other.request(path)).location, /login/);
  }
});

test("only the administrator can save products", async () => {
  const admin = newBrowser();
  assert.match((await admin.login(ADMIN.email, ADMIN.password)).location, /admin/);
  const save = await admin.openForm("/admin/products/new", "stock");
  const product = { name: "Approved", description: "", category: "Books", price: "1500.50", stock: "4" };

  const customer = newBrowser();
  await customer.register("sneaky@test.ng");
  await save({ ...product, name: "Forbidden" }, { cookie: customer.cookie });
  assert.equal(store.value("SELECT COUNT(*) FROM products WHERE name = 'Forbidden'"), 0);

  await save(product);
  assert.equal(store.value("SELECT price_kobo FROM products WHERE name = 'Approved'"), 150_050);
});

test("uploads are checked by content and served with the right type", async () => {
  const admin = newBrowser();
  await admin.login(ADMIN.email, ADMIN.password);
  const save = await admin.openForm("/admin/products/new", "stock");
  const product = { name: "With photo", description: "", category: "Books", price: "100", stock: "1" };

  const script = new File(["<script>alert(1)</script>"], "photo.jpg", { type: "image/jpeg" });
  assert.match((await save({ ...product, photo: script })).html, /Use a JPG, PNG or WebP photo/);

  const jpeg = new File([Buffer.from("ffd8ffe000104a464946", "hex")], "photo.jpg", { type: "image/jpeg" });
  await save({ ...product, photo: jpeg });
  const image = store.value("SELECT image FROM products WHERE name = 'With photo'");
  const response = await fetch(`${store.urls[0]}${image}`);
  assert.equal(response.headers.get("content-type"), "image/jpeg");
});

test("five wrong passwords lock the login, even with a forged address", async () => {
  await newBrowser().register("locked@test.ng");
  const attempt = async (password: string, address: string) => {
    const submit = await newBrowser().openForm("/login", "password");
    return submit({ email: "locked@test.ng", password }, { "x-forwarded-for": address });
  };
  for (let i = 0; i < 5; i++) {
    assert.match((await attempt("wrong-password", `10.0.0.${i}`)).html, /Wrong email or password/);
  }
  assert.match((await attempt("password123", "10.0.0.99")).html, /Too many wrong attempts/);
});
