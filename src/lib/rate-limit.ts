/* A simple per-connection limit for the server endpoints (enquiries, order
   tracking links). It lives in the server's memory, so it is a brake on
   floods from one connection rather than an exact count across servers.
   Indian mobile networks put hundreds of customers behind one address, so
   what customers do is limited generously; only guessing the staff key
   (lib/staff.ts) is kept tight. */

export function rateLimiter(limit: number, windowMs: number) {
  const recent = new Map<string, number[]>();
  return function tooMany(key: string, now: number = Date.now()): boolean {
    const hits = (recent.get(key) ?? []).filter((t) => now - t < windowMs);
    if (hits.length >= limit) {
      recent.set(key, hits);
      return true;
    }
    hits.push(now);
    recent.set(key, hits);
    // Keep the map small on a long-running server
    if (recent.size > 5000) {
      for (const [k, v] of recent) if (v.every((t) => now - t >= windowMs)) recent.delete(k);
    }
    return false;
  };
}

// The visitor's address as the hosting platform reports it
export function clientKey(request: Request): string {
  return (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
}
