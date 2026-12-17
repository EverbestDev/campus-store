import "server-only";
import { randomUUID } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { dataDir } from "@/lib/db";

const CONTENT_TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" } as const;
const NAME_PATTERN = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;

type Extension = keyof typeof CONTENT_TYPES;

const uploadsDir = path.join(dataDir, "uploads");

function detectType(bytes: Buffer): Extension | null {
  if (bytes.subarray(0, 3).toString("hex") === "ffd8ff") return "jpg";
  if (bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "png";
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") return "webp";
  return null;
}

export function savePhoto(bytes: Buffer): string | null {
  const extension = detectType(bytes);
  if (!extension) return null;
  mkdirSync(uploadsDir, { recursive: true });
  const name = `${randomUUID()}.${extension}`;
  writeFileSync(path.join(uploadsDir, name), bytes);
  return `/uploads/${name}`;
}

export async function readPhoto(name: string) {
  const extension = NAME_PATTERN.exec(name)?.[1] as Extension | undefined;
  if (!extension) return null;
  try {
    const bytes = await readFile(path.join(uploadsDir, name));
    return { bytes: new Uint8Array(bytes), contentType: CONTENT_TYPES[extension] };
  } catch {
    return null;
  }
}
