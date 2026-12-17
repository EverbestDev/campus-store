import { existsSync } from "node:fs";
import http, { type Server } from "node:http";
import https from "node:https";
import next from "next";
import { seed } from "../database/seed.ts";
import { loadCertificate } from "./certificate.ts";
import { httpPort, httpsPort, useHttps } from "./config.ts";
import { localAddresses } from "./network.ts";
import { redirectToHttps } from "./redirect.ts";
import { guard } from "./request-guard.ts";

function listen(server: Server, port: number): Promise<void> {
  return new Promise((resolve) => {
    server.on("error", (error: NodeJS.ErrnoException) => {
      console.error(error.code === "EADDRINUSE" ? `Port ${port} is already in use.` : error);
      process.exit(1);
    });
    server.listen(port, "0.0.0.0", resolve);
  });
}

function printAddresses() {
  const [scheme, port] = useHttps ? ["https", httpsPort] : ["http", httpPort];
  console.log(`\nStore is running.\n  This computer: ${scheme}://localhost:${port}`);
  for (const { name, address } of localAddresses()) {
    console.log(`  ${name}: ${scheme}://${address}:${port}`);
  }
}

if (!existsSync(".next/BUILD_ID")) {
  console.error("Build the store first: pnpm build");
  process.exit(1);
}

process.env.HTTPS = String(useHttps);
await seed();

const app = next({ dev: false, hostname: "0.0.0.0", port: useHttps ? httpsPort : httpPort });
await app.prepare();
const handler = guard(app.getRequestHandler());

if (useHttps) {
  await listen(https.createServer(await loadCertificate(), handler), httpsPort);
  await listen(http.createServer(redirectToHttps), httpPort);
} else {
  await listen(http.createServer(handler), httpPort);
}
printAddresses();
