import assert from "node:assert/strict";
import { X509Certificate } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { after, before, test } from "node:test";
import { Browser } from "./support/browser.ts";
import { TestStore } from "./support/store.ts";

process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

let store: TestStore;

before(async () => {
  store = await TestStore.start(1, { https: true });
});
after(() => store.stop());

test("plain HTTP addresses redirect to HTTPS", async () => {
  const response = await fetch(`${store.httpUrls[0]}/cart?from=phone`, { redirect: "manual" });
  assert.equal(response.status, 307);
  assert.equal(response.headers.get("location"), `${store.urls[0]}/cart?from=phone`);
});

test("the certificate covers this computer's address", () => {
  const certificate = new X509Certificate(readFileSync(path.join(store.dataDir, "certificate", "cert.pem")));
  assert.equal(certificate.checkIP("127.0.0.1"), "127.0.0.1");
  assert.equal(certificate.checkHost("localhost"), "localhost");
});

test("customers can buy over HTTPS with a secure cookie", async () => {
  const productId = store.addProduct(1);
  const browser = new Browser(store.urls[0]);
  await browser.register("secure@test.ng");
  assert.match(browser.cookie, /^__Host-store_session=/);
  await browser.addToCart(productId);
  const pay = await browser.openCheckout();
  assert.match((await pay()).location, /\/orders\/\d+/);
  assert.equal(store.unitsSold(productId), 1);
});
