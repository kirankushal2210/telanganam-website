/* The small shared store on the server, for data every visitor must see
   the same way (reviews, newsletter sign-ups) before the database holds
   everything. It is an Upstash Redis database over its web API: the free
   Upstash integration in Vercel sets UPSTASH_REDIS_REST_URL and
   UPSTASH_REDIS_REST_TOKEN (or KV_REST_API_URL and KV_REST_API_TOKEN).
   With neither set, the store is "not connected". REVIEWS_STORE=memory
   with REVIEWS_ALLOW_MEMORY=1 keeps it in this server's memory, for local
   tests only. */

export type Cmd = (string | number)[];

export interface KvBackend {
  run(cmds: Cmd[]): Promise<unknown[]>;
}

function upstash(): KvBackend | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  return {
    async run(cmds) {
      const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(cmds),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Store answered ${res.status}`);
      const out = (await res.json()) as { result?: unknown; error?: string }[];
      return out.map((o) => {
        if (o.error) throw new Error(o.error);
        return o.result;
      });
    },
  };
}

// Local tests only: a tiny Redis-like store in this server's memory
const mem = {
  hash: new Map<string, string>(),
  lists: new Map<string, string[]>(),
  keys: new Map<string, string>(),
  sets: new Map<string, Set<string>>(),
};
function memory(): KvBackend {
  const list = (k: string) => mem.lists.get(k) ?? [];
  const set = (k: string) => {
    if (!mem.sets.has(k)) mem.sets.set(k, new Set());
    return mem.sets.get(k)!;
  };
  return {
    async run(cmds) {
      return cmds.map(([op, key, ...args]) => {
        const k = String(key);
        switch (op) {
          case "HSET":
            mem.hash.set(`${k}|${args[0]}`, String(args[1]));
            return 1;
          case "HMGET":
            return args.map((f) => mem.hash.get(`${k}|${f}`) ?? null);
          case "LPUSH":
            mem.lists.set(k, [...args.map(String).reverse(), ...list(k)]);
            return list(k).length;
          case "LREM":
            mem.lists.set(k, list(k).filter((x) => x !== String(args[1])));
            return 1;
          case "LRANGE":
            return list(k).slice(Number(args[0]), Number(args[1]) === -1 ? undefined : Number(args[1]) + 1);
          case "SET":
            if (args.includes("NX") && mem.keys.has(k)) return null;
            mem.keys.set(k, String(args[0]));
            return "OK";
          case "DEL":
            return mem.keys.delete(k) ? 1 : 0;
          case "SADD": {
            const s = set(k);
            const before = s.size;
            args.forEach((a) => s.add(String(a)));
            return s.size - before;
          }
          case "SREM": {
            const s = set(k);
            return args.reduce<number>((n, a) => n + (s.delete(String(a)) ? 1 : 0), 0);
          }
          case "SISMEMBER":
            return set(k).has(String(args[0])) ? 1 : 0;
          case "SCARD":
            return set(k).size;
          case "SMEMBERS":
            return [...set(k)];
          default:
            throw new Error(`Unsupported ${op}`);
        }
      });
    },
  };
}

// Both settings together, so it can't be switched on by accident on the live site
export const memoryAllowed = () => process.env.REVIEWS_STORE === "memory" && process.env.REVIEWS_ALLOW_MEMORY === "1";

export function kvBackend(): KvBackend | null {
  const real = upstash();
  if (real) return real;
  return memoryAllowed() ? memory() : null;
}

export const kvConnected = () => kvBackend() !== null;
