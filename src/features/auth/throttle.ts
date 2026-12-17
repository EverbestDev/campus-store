const MAX_FAILURES = 5;
const WINDOW_MS = 5 * 60 * 1000;

const failures = new Map<string, { count: number; expiresAt: number }>();

export function isThrottled(key: string): boolean {
  const entry = failures.get(key);
  if (!entry) return false;
  if (entry.expiresAt < Date.now()) {
    failures.delete(key);
    return false;
  }
  return entry.count >= MAX_FAILURES;
}

export function recordFailure(key: string) {
  const count = (failures.get(key)?.count ?? 0) + 1;
  failures.set(key, { count, expiresAt: Date.now() + WINDOW_MS });
}

export function clearFailures(key: string) {
  failures.delete(key);
}
