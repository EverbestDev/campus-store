import os from "node:os";

export type LocalAddress = { name: string; address: string };

export function localAddresses(): LocalAddress[] {
  return Object.entries(os.networkInterfaces()).flatMap(([name, entries]) =>
    (entries ?? [])
      .filter((entry) => entry.family === "IPv4" && !entry.internal)
      .map((entry) => ({ name, address: entry.address })),
  );
}
