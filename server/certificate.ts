import { X509Certificate } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { generate } from "selfsigned";
import { dataDir } from "../src/lib/db.ts";
import { localAddresses } from "./network.ts";

const VALID_DAYS = 365;
const DAY_MS = 24 * 60 * 60 * 1000;
const folder = path.join(dataDir, "certificate");
const keyFile = path.join(folder, "key.pem");
const certFile = path.join(folder, "cert.pem");

function coversAddresses(pem: string, addresses: string[]): boolean {
  const certificate = new X509Certificate(pem);
  const current = new Date(certificate.validTo).getTime() > Date.now();
  return current && addresses.every((address) => certificate.checkIP(address) !== undefined);
}

export async function loadCertificate(): Promise<{ key: string; cert: string }> {
  const addresses = ["127.0.0.1", ...localAddresses().map(({ address }) => address)];
  if (existsSync(keyFile) && existsSync(certFile)) {
    const cert = readFileSync(certFile, "utf8");
    if (coversAddresses(cert, addresses)) return { key: readFileSync(keyFile, "utf8"), cert };
  }

  const created = await generate([{ name: "commonName", value: "Campus Store" }], {
    keySize: 2048,
    algorithm: "sha256",
    notBeforeDate: new Date(Date.now() - DAY_MS),
    notAfterDate: new Date(Date.now() + VALID_DAYS * DAY_MS),
    extensions: [
      { name: "basicConstraints", cA: false },
      { name: "keyUsage", digitalSignature: true, keyEncipherment: true },
      { name: "extKeyUsage", serverAuth: true },
      {
        name: "subjectAltName",
        altNames: [{ type: 2, value: "localhost" }, ...addresses.map((ip) => ({ type: 7 as const, ip }))],
      },
    ],
  });
  mkdirSync(folder, { recursive: true });
  writeFileSync(keyFile, created.private, { mode: 0o600 });
  writeFileSync(certFile, created.cert);
  return { key: created.private, cert: created.cert };
}
