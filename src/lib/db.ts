import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

type Value = string | number | null;

const root = process.cwd();
export const dataDir = process.env.DATA_DIR ?? path.join(root, "data");

let connection: DatabaseSync | undefined;

export function db(): DatabaseSync {
  if (connection) return connection;
  mkdirSync(dataDir, { recursive: true });
  const opened = new DatabaseSync(path.join(dataDir, "store.db"));
  opened.exec("PRAGMA busy_timeout = 5000; PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  opened.exec(readFileSync(path.join(root, "database", "schema.sql"), "utf8"));
  connection = opened;
  return connection;
}

export function one<T>(sql: string, ...params: Value[]): T | undefined {
  const row = db().prepare(sql).get(...params);
  return row && ({ ...row } as T);
}

export function all<T>(sql: string, ...params: Value[]): T[] {
  return db().prepare(sql).all(...params).map((row) => ({ ...row }) as T);
}

export function run(sql: string, ...params: Value[]): { changes: number; id: number } {
  const result = db().prepare(sql).run(...params);
  return { changes: Number(result.changes), id: Number(result.lastInsertRowid) };
}

export function transaction<T>(work: () => T): T {
  db().exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db().exec("COMMIT");
    return result;
  } catch (error) {
    db().exec("ROLLBACK");
    throw error;
  }
}
