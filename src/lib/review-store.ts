import type { Review } from "@/lib/reviews";

/* Where reviews are kept on the server. Reviews must be shared by every
   visitor, so they can't live in the browser. This uses an Upstash Redis
   database over its web API (the free Upstash integration in Vercel sets
   UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN, or KV_REST_API_URL
   and KV_REST_API_TOKEN). With neither set, the store is "not connected":
   reviews are still checked and written to the server log, and nothing is
   shown. REVIEWS_STORE=memory keeps them in memory, for local tests only.

   Keys: rv:all (hash id → review), rv:pending (ids waiting for approval),
   rv:approved:<productId> (ids shown on that product), rv:once:<order>:<product>
   (one review per product per order). */

type Cmd = (string | number)[];

interface Backend {
  run(cmds: Cmd[]): Promise<unknown[]>;
}

function upstash(): Backend | null {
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
      if (!res.ok) throw new Error(`Review store answered ${res.status}`);
      const out = (await res.json()) as { result?: unknown; error?: string }[];
      return out.map((o) => {
        if (o.error) throw new Error(o.error);
        return o.result;
      });
    },
  };
}

// Local tests only: a tiny Redis-like store in this server's memory
const mem = { hash: new Map<string, string>(), lists: new Map<string, string[]>(), keys: new Map<string, string>() };
function memory(): Backend {
  const list = (k: string) => mem.lists.get(k) ?? [];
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
          default:
            throw new Error(`Unsupported ${op}`);
        }
      });
    },
  };
}

function backend(): Backend | null {
  const real = upstash();
  if (real) return real;
  // Both settings together, so it can't be switched on by accident on the live site
  if (process.env.REVIEWS_STORE === "memory" && process.env.REVIEWS_ALLOW_MEMORY === "1") return memory();
  return null;
}

export const reviewStoreConnected = () => backend() !== null;

const parse = (raw: unknown): Review | null => {
  try {
    return typeof raw === "string" ? (JSON.parse(raw) as Review) : null;
  } catch {
    return null;
  }
};

async function load(db: Backend, ids: string[]): Promise<Review[]> {
  if (ids.length === 0) return [];
  const [rows] = await db.run([["HMGET", "rv:all", ...ids]]);
  return (rows as unknown[]).map(parse).filter((r): r is Review => r !== null);
}

// Saves a new review as pending; false when this order already reviewed it
export async function addReview(review: Review): Promise<"saved" | "duplicate" | "not-connected"> {
  const db = backend();
  if (!db) return "not-connected";
  const [first] = await db.run([["SET", `rv:once:${review.orderNumber}:${review.productId}`, review.id, "NX"]]);
  if (first === null) return "duplicate";
  await db.run([
    ["HSET", "rv:all", review.id, JSON.stringify(review)],
    ["LPUSH", "rv:pending", review.id],
  ]);
  return "saved";
}

export async function approvedReviews(productId: string): Promise<Review[]> {
  const db = backend();
  if (!db) return [];
  const [ids] = await db.run([["LRANGE", `rv:approved:${productId}`, 0, 499]]);
  return (await load(db, (ids as string[]) ?? [])).filter((r) => r.status === "approved");
}

export async function pendingReviews(): Promise<Review[]> {
  const db = backend();
  if (!db) return [];
  const [ids] = await db.run([["LRANGE", "rv:pending", 0, 199]]);
  return load(db, (ids as string[]) ?? []);
}

export async function decideReview(
  id: string,
  action: "approve" | "reject",
  reply: string,
): Promise<Review | null> {
  const db = backend();
  if (!db) return null;
  const [review] = await load(db, [id]);
  if (!review) return null;
  const next: Review = {
    ...review,
    status: action === "approve" ? "approved" : "rejected",
    reply: reply ? { text: reply, at: new Date().toISOString() } : review.reply,
  };
  const cmds: Cmd[] = [
    ["HSET", "rv:all", id, JSON.stringify(next)],
    ["LREM", "rv:pending", 0, id],
    ["LREM", `rv:approved:${review.productId}`, 0, id],
  ];
  if (action === "approve") cmds.push(["LPUSH", `rv:approved:${review.productId}`, id]);
  // A rejected review frees the order to write a better one
  else cmds.push(["DEL", `rv:once:${review.orderNumber}:${review.productId}`]);
  await db.run(cmds);
  return next;
}
