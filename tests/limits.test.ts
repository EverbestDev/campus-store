import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { Browser } from "./support/browser.ts";
import { TestStore } from "./support/store.ts";

let store: TestStore;

before(async () => {
  store = await TestStore.start(1, { env: { SIGN_UPS_PER_HOUR: "2", FORMS_PER_MINUTE: "6" } });
});
after(() => store.stop());

test("one device cannot create unlimited accounts or send unlimited forms", async () => {
  await new Browser(store.urls[0]).register("first@test.ng");
  await new Browser(store.urls[0]).register("second@test.ng");

  const submit = await new Browser(store.urls[0]).openForm("/register", "password");
  const details = { name: "Third Customer", email: "third@test.ng", password: "password123" };
  const refused = await submit(details, { "x-forwarded-for": "10.9.9.9" });
  assert.match(refused.html, /Too many new accounts/);
  assert.equal(store.value("SELECT COUNT(*) FROM users WHERE email = 'third@test.ng'"), 0);

  const statuses = [];
  for (let i = 0; i < 4; i++) statuses.push((await submit(details)).status);
  assert.deepEqual(statuses, [200, 200, 200, 429]);
  assert.equal((await fetch(store.urls[0])).status, 200);
});
