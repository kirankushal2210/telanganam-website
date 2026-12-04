// Load test for a LOCAL or STAGING copy only (never the live site).
//   k6 run -e BASE=http://localhost:3199 qa/load/k6-smoke.js
// 10 shoppers for 1 minute: home, a collection, a product, and the price check.
import http from "k6/http";
import { check, sleep } from "k6";

const BASE = __ENV.BASE || "http://localhost:3199";
if (/vercel\.app|telanganam\.(in|com)/.test(BASE)) throw new Error("Refusing to load-test the live site. Use a local or staging copy.");

export const options = {
  stages: [{ duration: "15s", target: 10 }, { duration: "30s", target: 10 }, { duration: "15s", target: 0 }],
  thresholds: { http_req_failed: ["rate<0.01"], http_req_duration: ["p(95)<1500"] },
};

export default function shopperVisit() {
  check(http.get(`${BASE}/`), { "home 200": (r) => r.status === 200 });
  check(http.get(`${BASE}/food`), { "kitchen 200": (r) => r.status === 200 });
  check(http.get(`${BASE}/shop/mutton-masala`), { "product 200": (r) => r.status === 200 });
  const q = http.post(`${BASE}/api/quote`, JSON.stringify({ lines: [{ variantId: "mutton-masala-500g", qty: 1 }], pincode: "500038" }), { headers: { "Content-Type": "application/json" } });
  check(q, { "quote 200": (r) => r.status === 200 });
  sleep(1);
}
