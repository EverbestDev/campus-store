import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer, type AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

export const ADMIN = { email: "admin@store.local", password: "admin-test-pass" };
export const STARTING_BALANCE = 5_000_000;

type Value = string | number;
type StoreOptions = { https?: boolean; env?: Record<string, string> };

const GENEROUS_LIMITS = { REQUESTS_PER_MINUTE: "100000", FORMS_PER_MINUTE: "100000", SIGN_UPS_PER_HOUR: "100000" };

async function freePort(): Promise<number> {
  const probe = createServer().listen(0);
  await once(probe, "listening");
  const { port } = probe.address() as AddressInfo;
  probe.close();
  await once(probe, "close");
  return port;
}

export class TestStore {
  readonly urls: string[] = [];
  readonly httpUrls: string[] = [];
  readonly dataDir = mkdtempSync(path.join(os.tmpdir(), "campus-store-"));
  private readonly processes: ChildProcess[] = [];
  private readonly options: StoreOptions;
  private database?: DatabaseSync;

  constructor(options: StoreOptions) {
    this.options = options;
  }

  static async start(instances: number, options: StoreOptions = {}): Promise<TestStore> {
    const store = new TestStore(options);
    for (let i = 0; i < instances; i++) await store.startInstance();
    store.database = new DatabaseSync(path.join(store.dataDir, "store.db"));
    store.database.exec("PRAGMA busy_timeout = 5000");
    return store;
  }

  async stop() {
    this.database?.close();
    for (const child of this.processes) {
      child.kill();
      if (child.exitCode === null) await once(child, "exit");
    }
    rmSync(this.dataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }

  addProduct(stock: number, naira = 1000): number {
    const result = this.database!
      .prepare("INSERT INTO products (name, category, price_kobo, stock) VALUES ('Test item', 'Books', ?, ?)")
      .run(naira * 100, stock);
    return Number(result.lastInsertRowid);
  }

  execute(sql: string, ...params: Value[]) {
    this.database!.prepare(sql).run(...params);
  }

  value(sql: string, ...params: Value[]) {
    const row = this.database!.prepare(sql).get(...params);
    return row && Object.values(row)[0];
  }

  stock(productId: number) {
    return this.value("SELECT stock FROM products WHERE id = ?", productId);
  }

  unitsSold(productId: number) {
    return this.value("SELECT COALESCE(SUM(quantity), 0) FROM order_items WHERE product_id = ?", productId);
  }

  balance(email: string) {
    return this.value("SELECT balance_kobo FROM users WHERE email = ?", email);
  }

  private async startInstance() {
    const port = await freePort();
    const httpsPort = await freePort();
    const { https, env } = this.options;
    const url = https ? `https://127.0.0.1:${httpsPort}` : `http://127.0.0.1:${port}`;
    const child = spawn(process.execPath, ["server/index.ts", ...(https ? [] : ["--http"])], {
      env: {
        ...process.env,
        ...GENEROUS_LIMITS,
        PORT: String(port),
        HTTPS_PORT: String(httpsPort),
        DATA_DIR: this.dataDir,
        ADMIN_PASSWORD: ADMIN.password,
        ...env,
      },
      stdio: ["ignore", "ignore", "inherit"],
    });
    this.processes.push(child);
    for (let attempt = 0; attempt < 150; attempt++) {
      const ready = await fetch(url).then((response) => response.ok, () => false);
      if (ready) {
        this.urls.push(url);
        this.httpUrls.push(`http://127.0.0.1:${port}`);
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    throw new Error(`${url} did not start`);
  }
}
