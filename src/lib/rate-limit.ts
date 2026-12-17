type Window = { count: number; resetsAt: number };
export type RateLimiter = { allow: (key: string) => boolean };

export function createRateLimiter(limit: number, windowMs: number): RateLimiter {
  const windows = new Map<string, Window>();

  function removeExpired(now: number) {
    for (const [key, window] of windows) {
      if (window.resetsAt <= now) windows.delete(key);
    }
  }
  setInterval(() => removeExpired(Date.now()), windowMs).unref();

  return {
    allow(key) {
      const now = Date.now();
      const current = windows.get(key);
      if (!current || current.resetsAt <= now) {
        windows.set(key, { count: 1, resetsAt: now + windowMs });
        return limit >= 1;
      }
      current.count += 1;
      return current.count <= limit;
    },
  };
}
