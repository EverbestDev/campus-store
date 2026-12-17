# Campus Store

CSC 415 LAN-based e-commerce application. One computer runs the store and customers on the same network shop from their own browsers. No Internet access is needed once it is built.

**Stack:** Next.js (frontend and backend), TypeScript, Tailwind CSS, SQLite (built into Node.js), Lucide icons.

## Run it

Requires Node.js 22.18 or newer and pnpm.

```
pnpm install
pnpm build
pnpm start
```

The first `pnpm start` prints the administrator's password once. Write it down, or choose your own with `pnpm set-admin <new-password>`. The terminal also lists the addresses to share; give classmates the one beside **Wi-Fi**, for example `https://192.168.0.3:8443`. Anyone who opens `http://192.168.0.3:8080` is redirected there.

The store creates its own certificate, so each browser shows a warning on the first visit. Choose **Advanced**, then continue. If a device refuses, stop the store and run `pnpm start:http` to use plain HTTP on port 8080.

| Command | Purpose |
| --- | --- |
| `pnpm start:http` | Run without HTTPS, as a backup |
| `pnpm dev` | Development server with live reload |
| `pnpm test` | Build, then run the end-to-end tests |
| `pnpm lint` | Check code style |

Run `pnpm build` while online: it downloads the font. To start again with fresh data, stop the store and delete the `data` folder.

## Class test checklist

1. Build the store the day before and open it from a phone on the network you will use. If the phone cannot connect but the host can, the network may be isolating devices, so use a router or hotspot.
2. Allow the ports through the firewall. In PowerShell as administrator:
   `New-NetFirewallRule -DisplayName "Campus Store" -Direction Inbound -Protocol TCP -LocalPort 8080,8443 -Action Allow`
3. Plug in the host computer and turn off sleep.
4. Last-unit test: log in as administrator, set one product's stock to 1, have two students open checkout for it, and take both to the final payment button and let them press it together. One gets a receipt. The other is told it is out of stock and is not charged.
5. Keep the administrator's Orders page on screen. It refreshes every 5 seconds.

## Structure

```
database/        schema.sql and the starting data
public/products/ product photos and their credits
scripts/         command-line tools
server/          HTTPS, request limits and startup on all network interfaces
src/app/         pages and routes only
src/components/  shared interface parts
src/features/    one folder per feature: auth, catalogue, cart, checkout, gateway, orders, admin
src/lib/         database, session, money and form helpers
tests/           end-to-end tests
```

## How it works

**Cart.** The browser holds a random session id in a cookie. The `sessions` table stores a hash of that id with the cart as `{ productId: quantity }`. Each request sends the cookie, so the server finds the same cart. Logging in issues a new id and keeps the cart.

**Payment.** Customers choose one of two simulated methods. Both work offline.

- *Card:* checkout creates a gateway transaction and opens a separate payment page. The customer enters a test card, then confirms with a one-time code. The card is charged only when the order is saved. If the item has sold out by then, the payment is cancelled.
- *Wallet:* each new customer starts with ₦50,000 of test money, recorded in a ledger.

Before saving an order, the server verifies the payment: it must equal the order's items and equal the amount the gateway captured or the wallet paid. If not, everything is undone. Only the listed test cards are accepted. Just the brand and last four digits are stored. The one-time code appears on screen because there is no real phone message.

**Last unit.** Checkout runs in one `BEGIN IMMEDIATE` transaction, so only one checkout can write at a time. Stock is checked and reduced in one statement:

```sql
UPDATE products SET stock = stock - ? WHERE id = ? AND active = 1 AND stock >= ?
```

If no row changes, the item has sold out and the transaction is rolled back. `CHECK (stock >= 0)` in the schema is a second safeguard. See `src/features/checkout/place-order.ts`.

**Double clicks.** Each checkout page has its own token, and the database allows one order per customer and token.

## Security

| Risk | Measure |
| --- | --- |
| Stolen passwords | Salted scrypt hashes |
| Password guessing | Five wrong attempts lock that email for that device for 5 minutes |
| Many fake accounts | Ten sign-ups per device per hour |
| Request flooding | 900 requests and 120 forms per device per minute |
| Traffic being read | HTTPS, with a `Secure` session cookie |
| SQL injection | Every query uses parameters |
| Cross-site scripting | React escapes output; the session cookie is `httpOnly` |
| Forged requests (CSRF) | `SameSite` cookie and origin check on every form |
| Changed prices | Prices and totals are calculated from the database |
| Seeing others' data | Every page and action checks the user and role on the server |
| Harmful uploads | File type is read from the content, names are random, size is limited |

**Known limits**

- The certificate is self-signed. It encrypts traffic, but no public authority confirms who owns the server, which is why browsers warn. A public site needs a certificate from a trusted authority.
- Request limits stop one device from overloading the store. They cannot stop a large attack from many devices.
- The one-time payment code is shown on screen. A real bank sends it to the customer's phone.
- With `pnpm start:http`, anyone on the network could read passwords and cookies.
