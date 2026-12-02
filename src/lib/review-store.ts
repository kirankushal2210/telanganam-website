import type { Review } from "@/lib/reviews";
import { kvBackend, type Cmd, type KvBackend as Backend } from "@/lib/kv";

/* Where reviews are kept on the server: the shared store in lib/kv.ts
   (Upstash Redis; memory for local tests). Reviews must be shared by every
   visitor, so they can't live in the browser. With no store connected,
   reviews are still checked and written to the server log, and nothing is
   shown.

   Keys: rv:all (hash id → review), rv:pending (ids waiting for approval),
   rv:approved:<productId> (ids shown on that product), rv:once:<order>:<product>
   (one review per product per order). */

const backend = kvBackend;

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
