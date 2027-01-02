// End-to-end browser tests for the shop, checkout, tracking, booking and
// staff admin. Run before every deploy:
//
//   npm run build && npm run test:e2e              (tests a local copy)
//   BASE=https://telanganam-website.vercel.app npm run test:e2e   (tests live)
//
// Uses Edge or Chrome already installed on the computer (set BROWSER to a
// path to choose), in a throwaway profile, at phone size. Each run starts
// with empty browser storage, so test orders never mix with real data.
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { existsSync } from "node:fs";
const STAFF_KEY = "test-staff-key-0123456789";
const LOCAL_RUN = !process.env.BASE;

const CANDIDATES = [
  process.env.BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const EDGE = CANDIDATES.find((p) => existsSync(p));
if (!EDGE) {
  console.error("No Edge or Chrome found. Set BROWSER to the browser path.");
  process.exit(2);
}
let BASE = process.env.BASE;
let server = null;
// A free port for this run's browser, so another browser already listening
// on a fixed port (another tool, an earlier run) is never driven by mistake
const PORT = await new Promise((resolve, reject) => {
  const probe = createServer();
  probe.once('error', reject);
  probe.listen(0, '127.0.0.1', () => { const { port } = probe.address(); probe.close(() => resolve(port)); });
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`);
};

// No BASE given: start the built site on a spare port and test that
if (!BASE) {
  // A free port, so another app already running on a fixed port is never
  // tested by mistake
  const SITE_PORT = await new Promise((resolve, reject) => {
    const probe = createServer();
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", () => { const { port } = probe.address(); probe.close(() => resolve(port)); });
  });
  BASE = `http://localhost:${SITE_PORT}`;
  // Run Next directly with Node so the server stops cleanly afterwards
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(SITE_PORT)], {
    stdio: "ignore",
    // Reviews kept in the test server's memory, with a test staff key
    env: { ...process.env, REVIEWS_STORE: "memory", REVIEWS_ALLOW_MEMORY: "1", REVIEWS_ADMIN_KEY: STAFF_KEY, SHOP_OPEN: "1" },
  });
  for (let i = 0; i < 60; i++) {
    try { if ((await fetch(BASE)).ok) break; } catch {}
    await sleep(500);
  }
}
console.log(`Testing ${BASE}
`);

const profile = mkdtempSync(join(tmpdir(), "tlg-e2e-"));
const edge = spawn(EDGE, [
  "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--disable-extensions",
  `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore" });

let ws, id = 0;
let fakes = [];
// Answer requests whose URL contains "match" with a made-up response
async function fake(list) {
  fakes = list;
  if (list.length) await send("Fetch.enable", { patterns: list.map((f) => ({ urlPattern: "*" + f.match + "*" })) });
  else await send("Fetch.disable");
}
const pending = new Map();
const errors = [];
function send(method, params = {}) {
  const msgId = ++id;
  ws.send(JSON.stringify({ id: msgId, method, params }));
  // A browser call that never answers fails after 30 s instead of freezing the run
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(msgId); reject(new Error(`${method} did not answer within 30 s`)); }, 30000);
    pending.set(msgId, { resolve: (v) => { clearTimeout(timer); resolve(v); }, reject });
  });
}
let stalls = 0;
async function evaluate(expression) {
  let r;
  try {
    r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  } catch (e) {
    // A busy computer can stall the page once; reload and try again. A real
    // freeze (an endless loop) stalls again and still fails the run.
    if (!String(e.message).includes("did not answer") || stalls >= 3) throw e;
    stalls++;
    console.log(`(page stalled, reloading and retrying: ${stalls})`);
    await send("Page.reload", {}).catch(() => {});
    await sleep(4000);
    r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  }
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}
async function go(path) {
  await send("Page.bringToFront");
  await send("Page.navigate", { url: BASE + path });
  await sleep(2500);
  // On a busy computer the page can need longer: product cards are ready once
  // stock has loaded and their buttons have names. Gives up after 15 seconds,
  // and the check that needed the button then fails as it should.
  for (let i = 0; i < 60; i++) {
    const ready = await evaluate(`document.readyState === "complete" && (!document.querySelector("article.product-card") || Boolean(document.querySelector('article.product-card button[aria-label^="Add to bag:"], article.product-card [aria-label^="Remove one"], article.product-card [aria-label^="Ask the price"]')))`).catch(() => false);
    if (ready) break;
    await sleep(250);
  }
}
// The shop's real stock, read and set as Admin does it
async function stockCounts() {
  return (await (await fetch(BASE + "/api/staff/stock", { headers: { "x-staff-key": STAFF_KEY } })).json()).counts ?? {};
}
async function setCount(variantId, qty) {
  const was = (await stockCounts())[variantId] ?? null;
  const res = await fetch(BASE + "/api/staff/stock", { method: "POST", headers: { "x-staff-key": STAFF_KEY, "content-type": "application/json" }, body: JSON.stringify({ variantId, qty, was }) });
  if (!res.ok) throw new Error("count not set: " + res.status);
}
// The order as the website's server gives it to Admin
// An order placed straight on the server, as the checkout page sends it
async function placeDirect(number) {
  const customer = { name: "Test Customer", phone: "9876543210", email: "", address: "Flat 4, Road 2", city: "Hyderabad", state: "Telangana", pincode: "500038", zone: "hyderabad" };
  const body = { number, createdAt: new Date().toISOString(), customer, giftNote: "", items: [{ variantId: "mutton-masala-100g", qty: 1, unitPrice: 145 }], couponCode: null, discount: 0, shipping: 79, total: 224 };
  return (await fetch(BASE + "/api/receipt", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })).json();
}
async function staffOrder(number) {
  const res = await fetch(BASE + "/api/staff/orders", { headers: { "x-staff-key": STAFF_KEY } });
  return (await res.json()).orders?.find((o) => o.number === number);
}
// React-controlled inputs need the native setter plus an input event
const fill = (selector, value) => evaluate(`(() => {
  const el = document.querySelector(${JSON.stringify(selector)});
  if (!el) return false;
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, ${JSON.stringify(value)});
  el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
  return true;
})()`);
const clickText = (text, tag = "button") => evaluate(`(() => {
  const el = [...document.querySelectorAll(${JSON.stringify(tag)})].find(b => b.textContent.trim().startsWith(${JSON.stringify(text)}));
  if (!el) return false; el.click(); return true;
})()`);
// On phones the coupon and the full total open with one tap
const openSummary = async () => {
  await evaluate(`document.querySelector('button[aria-controls="checkout-items"][aria-expanded="false"]')?.click()`);
  await sleep(200);
};
// Waits until checkout knows the ways to pay
const toPayment = async () => {
  for (let i = 0; i < 40 && !(await evaluate(`[...document.querySelectorAll("button")].some((b) => b.textContent.startsWith("Place order"))`)); i++) await sleep(100);
};
// Types into an Admin box that saves when it is left, and waits for the save
const typeInto = async (selector, value) => {
  const el = `document.querySelector(${JSON.stringify(selector)})`;
  for (let i = 0; i < 40 && !(await evaluate(`Boolean(${el}) && !${el}.disabled`)); i++) await sleep(150);
  await evaluate(`(() => { const el = ${el}; el.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, ${JSON.stringify(value)}); el.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  await sleep(200);
  await evaluate(`${el}.dispatchEvent(new FocusEvent("focusout", { bubbles: true }))`);
  await sleep(1200);
};
// This device forgets the staff changes it knew, so only the server can tell it
const forgetShelf = () => evaluate(`(() => { const s = JSON.parse(localStorage.getItem("telanganam_store_v1") || "null"); if (s) localStorage.setItem("telanganam_store_v1", JSON.stringify({ ...s, priceOverrides: {}, hiddenProducts: [] })); })()`);
const store = () => evaluate(`JSON.parse(localStorage.getItem("telanganam_store_v1") || "null")`);
// Headings and buttons are shown in capitals by CSS; read the words as they are written
const bodyText = () => evaluate(`(() => { const s = document.createElement("style"); s.textContent = "*{text-transform:none!important}"; document.head.append(s); const t = document.body.innerText; s.remove(); return t; })()`);
let lastText = "";
const cartTextIncludes = (t) => lastText.includes(t);

try {
  let ver;
  // Up to a minute: the browser can take a while to open on a busy computer
  for (let i = 0; i < 200 && !ver; i++) {
    try { ver = await (await fetch(`http://127.0.0.1:${PORT}/json/version`)).json(); } catch { await sleep(300); }
  }
  const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" })).json();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id).resolve(msg.result ?? msg); pending.delete(msg.id); }
    if (msg.method === "Runtime.exceptionThrown") errors.push(msg.params.exceptionDetails.exception?.description?.split("\n")[0]);
    // The server turning away a changed tracking link, a cancel after the
    // parcel left, or an order for sold-out packs (tested on purpose), is expected
    if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error" && !/status of 503/.test(msg.params.entry.text) && !String(msg.params.entry.url || "").includes("/api/receipt/open") && !(/status of 409/.test(msg.params.entry.text) && /\/api\/(order-request|receipt)$/.test(String(msg.params.entry.url || ""))) && !(/status of 401/.test(msg.params.entry.text) && /\/api\/(newsletter|staff)$/.test(String(msg.params.entry.url || "")))) errors.push(msg.params.entry.text + (msg.params.entry.url ? " [" + msg.params.entry.url.replace(BASE, "").slice(0, 80) + "]" : ""));
    // Faked server answers (see fake() above), e.g. an India Post outage
    if (msg.method === "Fetch.requestPaused") {
      const hit = fakes.find((f) => msg.params.request.url.includes(f.match));
      if (hit) {
        const body = Buffer.from(JSON.stringify(hit.body)).toString("base64");
        send("Fetch.fulfillRequest", { requestId: msg.params.requestId, responseCode: hit.status, responseHeaders: [{ name: "Content-Type", value: "application/json" }], body });
      } else send("Fetch.continueRequest", { requestId: msg.params.requestId });
    }
  };
  await send("Page.enable"); await send("Runtime.enable"); await send("Log.enable");
  // The "Get 10% off" pop-up would cover whatever is being tested; it has its own test
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `try { if (!localStorage.getItem("telanganam_welcome_v1")) localStorage.setItem("telanganam_welcome_v1", "joined"); } catch {}` });
  // The browser sometimes opens a tab of its own in front. Admin loads orders
  // only while its page is in view, so the tested page has to stay in view
  await send("Emulation.setFocusEmulationEnabled", { enabled: true });
  await send("Page.bringToFront");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

  // 1. Shop: stock loads, add to bag
  await go("/shop");
  const s0 = await store();
  check("A new visitor gets the shop's counts, and none are made up", s0?.stockKnown === true && Object.keys(s0.stock).length === 0, JSON.stringify(s0?.stock));
  const added = await evaluate(`(() => { const b = document.querySelector('button[aria-label^="Add to bag: Mutton Masala"]'); if (!b) return false; b.click(); return true; })()`);
  await sleep(400);
  const cart = await evaluate(`JSON.parse(localStorage.getItem("telanganam_cart_v1") || "[]")`);
  check("ADD puts Mutton Masala in the bag", added && cart.length === 1, `${cart.length} line(s)`);
  // Staff count one saree, and the shop shows it
  await setCount("ikat-silk-saree-std", 1);
  await go("/shop");
  const lowBadge = (await bodyText()).match(/Only \d+ left/);
  check("Low-stock badge shows on the shop", Boolean(lowBadge), lowBadge?.[0] ?? "none");

  // 2. No batch or best-before dates: the shop doesn't keep them
  await go("/shop/mutton-masala");
  const pdp = await bodyText();
  check("Product page shows no made-up batch or best-before date", pdp.includes("In stock") && !/\bbatch B\d|best before|made \d/i.test(pdp));

  // 3. Checkout with coupon
  await evaluate(`(() => { const c = JSON.parse(localStorage.getItem("telanganam_cart_v1")); c[0].qty = 4; localStorage.setItem("telanganam_cart_v1", JSON.stringify(c)); })()`);
  await go("/checkout");
  await toPayment(); await clickText("Place order");
  await sleep(300);
  check("Checkout blocks an empty form", (await bodyText()).includes("Enter your name."));
  await fill('input[autocomplete="given-name"]', "Test Customer");
  await fill('input[autocomplete="tel"]', "+91 98765 43210");
  await fill('input[autocomplete="address-line1"]', "Flat 4, Road 2");
  const cityValue = () => evaluate(`document.querySelector('input[autocomplete="address-level2"]').value + " / " + document.querySelector('select[autocomplete="address-level1"]').value`);
  check("City starts empty, not Hyderabad", (await cityValue()) === " / ");
  await fill('input[autocomplete="postal-code"]', "400001");
  for (let i = 0; i < 40 && !(await cityValue()).startsWith("Mumbai"); i++) await sleep(250);
  check("PIN 400001 fills Mumbai, Maharashtra with the Rest of India rate", (await cityValue()) === "Mumbai / Maharashtra" && (await bodyText()).includes("Delivery to this PIN code: ₹149"), await cityValue());
  await fill('input[autocomplete="postal-code"]', "501301");
  await sleep(300);
  check("Suburb PIN 501301 pays the Rest of India rate", (await bodyText()).includes("Delivery to this PIN code: ₹149"));
  await fill('input[autocomplete="postal-code"]', "999999");
  await sleep(200);
  await fill('input[autocomplete="postal-code"]', "500038");
  const areaText = () => evaluate(`[...document.querySelectorAll('[aria-label="Areas for this PIN code"] button, #area-options option')].map(e => e.textContent || e.value).join(", ")`);
  // Wait for this PIN's own answer: the area list, not just the city name
  for (let i = 0; i < 40 && !(await areaText()).includes("Sanjeev Reddy Nagar"); i++) await sleep(250);
  const areas = await evaluate(`[...document.querySelectorAll('[aria-label="Areas for this PIN code"] button, #area-options option')].map(e => e.textContent || e.value).join(", ")`);
  check("PIN 500038 fills Hyderabad, Telangana, suggests the area, no same-day promise", (await cityValue()) === "Hyderabad / Telangana" && /Sanjeev Reddy Nagar/.test(areas) && (await bodyText()).includes("Delivery to this PIN code: ₹79") && !/same.day/i.test(await bodyText()), `${await cityValue()}; ${areas}`);
  await openSummary();
  await fill("#coupon", "WELCOME10");
  await clickText("Apply");
  await sleep(300);
  check("Coupon WELCOME10 applies", (await bodyText()).includes("WELCOME10 applied"));
  await setCount("mutton-masala-100g", 20);
  const before = await store();
  check("Checkout shows the GST inside the total", (await bodyText()).includes("Includes GST of ₹28.62 (CGST + SGST)"));
  await toPayment();
  const payPage = await bodyText();
  check("Checkout offers cash on delivery on the same page, before any order is placed", payPage.includes("Payment") && payPage.includes("Cash on delivery") && !/UPI payment link/.test(payPage) && (await store()).orders.length === before.orders.length);
  check("Checkout has its own logo and no site menu", await evaluate(`!document.querySelector("body > header, .site-footer") && !!document.querySelector(".checkout-page .logo-mark")`));
  // Two taps in a row must still make one order
  await evaluate(`(() => { const b = [...document.querySelectorAll("button")].find(x => x.textContent.trim().startsWith("Place order")); b.click(); b.click(); })()`);
  await sleep(2500);
  // A busy computer can need longer to open the confirmation page
  for (let i = 0; i < 40 && !(await evaluate("location.href")).includes("/order?no="); i++) await sleep(250);
  const url = await evaluate("location.href");
  const orderNo = new URL(url).searchParams.get("no");
  check("Placing the order opens the confirmation page", url.includes("/order?no="), orderNo ?? url);
  const placed = (await store()).orders[0];
  check("The server price check verified the order total", placed?.priceCheck?.status === "verified" && placed.priceCheck.serverTotal === placed.total, JSON.stringify(placed?.priceCheck));
  const after = await store();
  const order = after.orders[0];
  const left = (await stockCounts())["mutton-masala-100g"];
  check("Order saved with coupon discount and price re-check", order && order.discount === Math.round(145 * 4 * 0.1) && order.subtotal === 580, order ? `subtotal ${order.subtotal}, discount ${order.discount}, total ${order.total}` : "no order");
  check("The order takes 4 packs from the shop's stock, once", left === 16, `20 → ${left}`);
  check("A double tap on Place order makes only one order", after.orders.length === before.orders.length + 1, `${after.orders.length - before.orders.length} new`);
  const t = order?.tax;
  check("Order records GST as CGST + SGST for Telangana", t && t.kind === "intra" && t.igst === 0 && Math.abs(t.taxable + t.cgst + t.sgst - order.total) < 0.011, t ? `taxable ${t.taxable}, CGST ${t.cgst}, SGST ${t.sgst}` : "none");
  check("Bag cleared after ordering", (await evaluate(`localStorage.getItem("telanganam_cart_v1")`)) === "[]");
  check("Confirmation page shows the thank-you message", (await bodyText()).includes("your order is placed"));
  check("Order page shows no made-up batch or best-before date", !/\bbatch B\d|best before/i.test(await bodyText()));
  // No Razorpay keys on the test server: cash on delivery is the way to pay
  const payStatus = await evaluate(`fetch("/api/payments/razorpay").then(r => r.json())`);
  check("Online payment reports itself as off without Razorpay keys", payStatus && payStatus.enabled === false, JSON.stringify(payStatus));
  check("The order page says to keep the cash ready, with no payment link", /please keep ₹\d+ ready/.test(await bodyText()) && !/UPI/.test(await evaluate(`document.querySelector("main").innerText`)));
  const receipt = (await store()).orders.find((o) => o.number === orderNo)?.receipt ?? "";
  check("Server sealed the order into a tracking link", /^[A-Za-z0-9_-]{60,}$/.test(receipt) && (await bodyText()).includes("Copy tracking link"), receipt ? receipt.length + " characters" : "no link");
  check("Confirmation page links to the proforma invoice", (await bodyText()).includes("Proforma invoice (PDF)"));

  // 3b. Invoice: proforma until paid, GST figures from the order
  await go(`/invoice?no=${orderNo}`);
  const proforma = await bodyText();
  const invoiceNo = orderNo.replace(/^TLG-/, "");
  check("Invoice page shows a proforma invoice with the GST figures", /proforma invoice/i.test(proforma) && proforma.includes(invoiceNo) && proforma.includes("CGST") && proforma.includes("Payment pending") && /Rupees .* only/.test(proforma), proforma.slice(0, 120));
  check("Invoice page is set up to print only the invoice", (await evaluate(`document.documentElement.dataset.print`)) === "invoice" && (await evaluate(`!!document.querySelector(".invoice-sheet")`)));
  // Opened from the sealed tracking link, on any device
  await go(`/invoice?r=${receipt}`);
  await sleep(1500);
  check("Invoice opens from the tracking link too", (await bodyText()).includes(invoiceNo), (await bodyText()).slice(0, 120));

  // 4. Tracking
  await go(`/track?no=${orderNo}`);
  await fill('input[type="tel"]', "9876543210");
  await clickText("Track");
  await sleep(500);
  const track = await bodyText();
  check("Tracking finds the order with number + phone", track.includes("Cancel this order") && track.includes(orderNo));

  // 5. Admin: locked until staff sign in, then the order is visible and can
  // be marked packed and shipped
  if (LOCAL_RUN) {
    await go("/admin/orders");
    check("Admin asks for a staff sign-in", (await evaluate("location.pathname")) === "/staff" && (await bodyText()).includes("Staff sign-in"));
    await fill('input[type="password"]', "wrong-key-000000000000");
    await clickText("Sign in");
    let wrong = "";
    for (let i = 0; i < 20 && !wrong.includes("not right"); i++) { await sleep(250); wrong = await bodyText(); }
    check("A wrong staff key is refused", wrong.includes("not right"));
    await fill('input[type="password"]', STAFF_KEY);
    await clickText("Sign in");
    for (let i = 0; i < 40 && (await evaluate("location.pathname")) !== "/admin/orders"; i++) await sleep(250);
    check("The staff key opens the page that was asked for", (await evaluate("location.pathname")) === "/admin/orders");
    const noCookie = await fetch(BASE + "/api/staff/inbox");
    check("The orders inbox needs a staff sign-in", noCookie.status === 401, "status " + noCookie.status);
    const sheet = async (words) => { let t = ""; for (let i = 0; i < 40 && !t.includes(words); i++) { await sleep(250); t = await bodyText(); } return t; };
    await go(`/admin/orders?no=${orderNo}`);
    const fresh = await sheet("Mark packed");
    const listed = fresh.includes(orderNo) && fresh.includes("Deliver to");
    // On a failure, say what the page showed instead
    check("Order shows in staff admin", listed, listed ? "" : `${await evaluate("location.href")} ${JSON.stringify(fresh.slice(0, 600))}`);
    check("Cash on delivery can be packed, and says what to collect", /collect ₹\d+ when it is delivered/.test(fresh) && !fresh.includes("Mark payment received"));
    await clickText("Mark packed"); await sheet("Undo last change"); await sleep(1000);
    await fill("#order-courier", "Delhivery");
    await fill("#order-awb", "AWB123456");
    await sleep(200);
    await clickText("Mark shipped"); await sheet("Mark delivered");
    await clickText("Mark delivered"); await sheet("Mark cash received");
    await clickText("Mark cash received"); await sheet("Nothing left to do");
    const kept = await staffOrder(orderNo);
    check("Admin marks packed, shipped, delivered and cash received, on the website's server", kept?.payment === "paid" && kept.status === "delivered" && kept.awb === "AWB123456", `${kept?.payment} / ${kept?.status}`);
  }

  // 5b. Once paid, the invoice becomes a tax invoice dated on the payment
  await go(`/invoice?no=${orderNo}`);
  const taxInvoice = await bodyText();
  check("Paid order gets a tax invoice", /tax invoice/i.test(taxInvoice) && /Paid on /.test(taxInvoice) && !/proforma/i.test(taxInvoice), taxInvoice.slice(0, 120));

  // 6. Admin price change reaches the shop
  await go("/admin/products");
  await typeInto('input[aria-label^="Price in rupees: Mutton Masala, 100 g"]', "150");
  // A customer's phone has no copy of the change: only the server can tell it
  await forgetShelf();
  await go("/shop/mutton-masala");
  check("Staff price change shows on the product page", (await bodyText()).includes("₹150"));
  const staffQuote = await evaluate(`fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines: [{ variantId: "mutton-masala-100g", qty: 1 }], pincode: "500034", state: "Telangana" }) }).then(r => r.json())`);
  check("The server prices orders at the staff price", staffQuote.subtotal === 150, String(staffQuote.subtotal));

  // 6b. Bag shows the staff price, not the price saved when it was added
  await evaluate(`localStorage.setItem("telanganam_cart_v1", JSON.stringify([{ productId: "mutton-masala", slug: "mutton-masala", name: "Mutton Masala", te: "", image: "/images/mutton-masala.jpg", variantId: "mutton-masala-100g", variantLabel: "100 g pack", unitLabel: "pack", price: 145, qty: 1 }]))`);
  await go("/cart");
  const cartText = await bodyText();
  check("Bag page shows the staff price", cartText.includes("₹150") && cartText.includes("Price changed from ₹145 to ₹150"));

  // 6c. Short of free delivery, the bag offers things that are not in it yet
  const offers = () => evaluate(`[...document.querySelectorAll("[data-bag-suggestions] li")].map((li) => li.innerText.replace(/\s+/g, " "))`);
  const savedBag = () => evaluate(`JSON.parse(localStorage.getItem("telanganam_cart_v1") || "[]")`);
  const firstOffers = await offers();
  check("Bag offers 3 things to reach free delivery", firstOffers.length === 3 && !firstOffers.some((o) => o.includes("Mutton Masala")), firstOffers.join(" | "));
  await evaluate(`document.querySelector("[data-bag-suggestions] li button").click()`);
  await sleep(400);
  const withOffer = await savedBag();
  check("Add puts the offer in the bag and takes it off the list", withOffer.length === 2 && !(await offers()).some((o) => o.includes(withOffer[1].name)), withOffer.map((l) => l.variantId).join(", "));
  await evaluate(`localStorage.setItem("telanganam_cart_v1", JSON.stringify(JSON.parse(localStorage.getItem("telanganam_cart_v1")).slice(0, 1).map((l) => ({ ...l, qty: 14 }))))`);
  await go("/cart");
  check("No offers once delivery is free across India", (await bodyText()).includes("Free delivery across India") && (await offers()).length === 0);
  await evaluate(`localStorage.setItem("telanganam_cart_v1", "[]")`);

  // 6b. Mandatory hierarchy (DESIGN.md): Events → Telangaanam Kitchen → Handlooms → Gifts
  await go("/");
  const ORDER = "Events | Telangaanam Kitchen | Handlooms | Gifts";
  const nav = await evaluate(`[...document.querySelectorAll('nav[aria-label="Primary navigation"] [data-nav-item] > button, nav[aria-label="Primary navigation"] [data-nav-item] > a')].map(a => a.textContent.trim()).join(" | ")`);
  check("Menu reads Events | Telangaanam Kitchen | Handlooms | Gifts | Our Story", nav === ORDER + " | Our Story", nav);
  const tiles = await evaluate(`[...document.querySelectorAll("#sections h3")].map(h => h.textContent.trim()).join(" | ")`);
  const TILES = ORDER.replace("Events", "Festivals"); // the owner's name for the first tile
  check("Home category discovery runs Festivals, Kitchen, Handlooms, Gifts", tiles === TILES, tiles === TILES ? tiles : tiles + " || " + (await evaluate(`[...document.querySelectorAll("#sections")].map(n => n.parentElement.tagName + "#" + n.parentElement.id + "<" + n.parentElement.parentElement.tagName + "#" + n.parentElement.parentElement.id + (n.closest("[hidden]") ? "[hidden]" : "")).join(" ; ") + " mains=" + document.querySelectorAll("main").length + " url=" + location.href + " errs=" + ${JSON.stringify("")}`)) + " console=" + errors.slice(-3).join(" | "));
  const homeOrder = await evaluate(`[...document.querySelectorAll("[data-home-section]")].map(s => s.dataset.homeSection).join(",")`);
  check("Home sections 01–04 run events, kitchen, handlooms, gifts", homeOrder === "events,kitchen,handlooms,gifts", homeOrder);
  const footerShop = await evaluate(`[...document.querySelectorAll('footer nav')].filter(n => n.querySelector("h2")).map(n => n.querySelector("h2").textContent.trim()).join(",") + " / " + [...document.querySelectorAll('nav[aria-label="Footer: Shop"] a')].map(a => a.textContent.trim()).filter(t => ["Telangaanam Kitchen","Handlooms","Gifts"].includes(t)).join(",")`);
  check("Footer puts Events first, then Kitchen, Handlooms, Gifts", footerShop.startsWith("Events,Shop") && footerShop.endsWith("Telangaanam Kitchen,Handlooms,Gifts"), footerShop);
  // Home banners: five pictures, the first loaded eagerly, no dots or arrows; they change on their own, and with the arrow keys
  const bannerState = () => evaluate(`(() => { const s = document.querySelector("[data-hero-banners]"); if (!s) return "none"; const slides = [...s.querySelectorAll("[aria-roledescription=slide]")]; const current = slides.findIndex(l => l.getAttribute("aria-hidden") !== "true"); const imgs = slides.map(l => l.querySelector("img")); return slides.length + ":" + current + ":" + (imgs[0]?.getAttribute("loading") !== "lazy") + ":" + (imgs[0]?.getAttribute("src") || "").includes("Hero%20banner") + ":" + s.querySelectorAll("button:not(.hero-pause)").length; })()`);
  check("Home opens on the original-taste banner, first of five, loaded eagerly, with no dots or arrows", (await bannerState()) === "5:0:true:true:0", await bannerState());
  await sleep(5600);
  check("After five seconds the banner moves on by itself to sweets and savouries, linking to the Kitchen", (await bannerState()).startsWith("5:1:") && (await evaluate(`document.querySelector("[data-hero-banners] [aria-roledescription=slide]:nth-child(2) a").getAttribute("href")`)) === "/food?category=pindi-vantalu", await bannerState());
  await evaluate(`(() => { const a = document.querySelector('[data-hero-banners] [aria-hidden="false"] a'); a.focus(); a.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })); })()`);
  await sleep(200);
  check("The right arrow key moves on to the folk heritage banner, linking to Events", (await bannerState()).startsWith("5:2:") && (await evaluate(`document.querySelector("[data-hero-banners] [aria-roledescription=slide]:nth-child(3) a").getAttribute("href")`)) === "/events", await bannerState());
  check("Each home banner has its own button on the picture, and there are no buttons under the banner", (await evaluate(`[...document.querySelectorAll("[data-hero-banners] .banner-cta")].map(b => b.textContent.trim()).join("|")`)) === "Shop all|Shop sweets|Plan an event|Shop sarees|Shop masalas" && (await evaluate(`document.querySelector("[data-hero-banners]").nextElementSibling === null`)), await evaluate(`[...document.querySelectorAll("[data-hero-banners] .banner-cta")].map(b => b.textContent.trim()).join("|")`));
  check("Events section: three booking buttons, each opening the form with its service chosen", (await evaluate(`[...document.querySelectorAll('#events a[href^="/book?service="]')].map(a => a.textContent.trim()).join("|")`)) === "Book catering|Book a festival|Book an artist", await evaluate(`[...document.querySelectorAll('#events a[href^="/book"]')].map(a => a.getAttribute("href")).join(" ")`));
  check("Home keeps the illustrative-photo note", (await bodyText()).includes("illustrative"));
  // Featured tabs: arrow key moves to the next tab and shows its products
  // The All tab is open first: every kitchen product in one row, with a Next arrow
  check("Kitchen opens on an All tab with more than four products and a Next arrow", (await evaluate(`document.querySelector('[role="tab"]')?.textContent`)) === "All" && (await evaluate(`document.querySelectorAll('#kitchen [role="tabpanel"] li').length`)) > 4 && (await evaluate(`Boolean(document.querySelector('#kitchen button[aria-label="Next All products"]'))`)), await evaluate(`document.querySelector('[role="tab"]')?.textContent + ":" + document.querySelectorAll('#kitchen [role="tabpanel"] li').length`));
  await evaluate(`document.querySelector('[role="tab"][aria-selected="true"]').focus()`);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "ArrowRight", code: "ArrowRight", windowsVirtualKeyCode: 39 });
  await sleep(200);
  const tab = await evaluate(`document.activeElement?.getAttribute("role") + ":" + document.activeElement?.textContent + ":" + document.querySelector('[role="tabpanel"]').textContent.includes("Mutton Masala")`);
  check("The top menu is plain words, with no icons", await evaluate(`[...document.querySelectorAll('nav[aria-label="Primary navigation"] [data-nav-item] > * > svg')].length === 0`));
  check("Kitchen tabs move with the arrow keys", tab === "tab:Masalas:true", tab);
  // Phone menu lists the four groups in the same order
  await evaluate(`document.querySelector('button[aria-label="Open menu"]').click()`);
  await sleep(300);
  const drawerOrder = await evaluate(`(() => { const t = document.querySelector("#mobile-nav-drawer").textContent; const idx = ["Events","Telangaanam Kitchen","Handlooms","Gifts"].map(w => t.indexOf(w)); return idx.join(","); })()`);
  check("Phone menu runs Events, Kitchen, Handlooms, Gifts", drawerOrder.split(",").map(Number).every((n, i, a) => n >= 0 && (i === 0 || n > a[i - 1])), drawerOrder);
  await go("/");

  // 6b1. Phone menu: opens, Escape closes it and focus goes back to the button
  await evaluate(`document.querySelector('button[aria-label="Open menu"]').focus(); document.querySelector('button[aria-label="Open menu"]').click()`);
  await sleep(300);
  const menuOpen = await evaluate(`Boolean(document.querySelector("#mobile-nav-drawer"))`);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await sleep(300);
  const menuAfter = await evaluate(`!document.querySelector("#mobile-nav-drawer") && document.activeElement?.getAttribute("aria-label") === "Open menu"`);
  check("Phone menu opens, Escape closes it, focus returns to the menu button", menuOpen && menuAfter);

  // 6b2. Header search uses the catalog and lands on search results
  await evaluate(`document.querySelector('button[aria-label="Search products"]').click()`);
  await sleep(300);
  await fill('[role="dialog"] input[type="search"]', "sakinalu");
  await sleep(300);
  const live = await evaluate(`[...document.querySelectorAll('[role="dialog"] a[href^="/shop/"]')].map(a => a.getAttribute("href")).join(",")`);
  check("Header search suggests Sakinalu from the catalog", live.includes("/shop/sakinalu"), live);
  await go("/shop?q=sakinalu");
  const sr = await bodyText();
  check("Search results page shows the match and a count", sr.includes("Search results") && sr.includes("Sakinalu") && /\b3 products\b/.test(sr) && sr.includes("Utsav Trunk"), sr.match(/\d+ products?/)?.[0] ?? "no count");
  await go("/shop?q=zzzz");
  check("Search with no match shows the empty state", (await bodyText()).includes("No products match"));

  // 6b3. Collection filters live in the URL: direct link, and Back returns to it
  await go("/food?category=masalas&size=250%20g");
  const fm = await bodyText();
  check("Direct link /food?category=masalas&size=250 g filters to masalas", fm.includes("Mutton Masala") && !fm.includes("Sakinalu") && fm.includes("Masalas"));
  await go("/shop/mutton-masala");
  await evaluate("history.back()"); await sleep(2000);
  check("Browser Back returns to the filtered collection", (await evaluate("location.pathname + location.search")) === "/food?category=masalas&size=250+g" || (await evaluate("decodeURIComponent(location.search)")).includes("size=250"), await evaluate("location.pathname + location.search"));
  await go("/handlooms");
  // On a slow connection the button exists before it is wired up: try until the drawer opens
  let drawer = false;
  for (let i = 0; i < 10 && !drawer; i++) {
    await clickText("Filter"); await sleep(500);
    drawer = await evaluate(`Boolean(document.querySelector('[role="dialog"][aria-labelledby="filter-drawer-title"]'))`);
  }
  await evaluate(`[...document.querySelectorAll('[role="dialog"] button[aria-pressed]')].find(b => b.textContent.trim() === "Cotton").click()`);
  // The URL updates after the click; on a slow connection that can take a moment
  let cotton = "";
  for (let i = 0; i < 20 && !cotton.includes("fabric=cotton"); i++) { await sleep(250); cotton = await evaluate("location.search"); }
  check("Phone filter drawer sets fabric=cotton in the URL", drawer && cotton.includes("fabric=cotton"), "drawer " + drawer + " | " + (cotton || "no query"));

  // 6b4. Card size choice puts the right line in the bag (masala, snack, handloom, gift)
  await evaluate(`localStorage.setItem("telanganam_cart_v1", "[]")`);
  await go("/food");
  await evaluate(`(() => { const g = document.querySelector('[role="radiogroup"][aria-label="Mutton Masala size"]'); [...g.querySelectorAll("button")].find(b => b.textContent.trim() === "250 g").click(); })()`);
  await sleep(150);
  await evaluate(`document.querySelector('button[aria-label="Add to bag: Mutton Masala, 250 g"]').click()`);
  await evaluate(`(() => { const g = document.querySelector('[role="radiogroup"][aria-label="Sakinalu size"]'); [...g.querySelectorAll("button")].find(b => b.textContent.trim() === "1 kg").click(); })()`);
  await sleep(150);
  await evaluate(`document.querySelector('button[aria-label="Add to bag: Sakinalu, 1 kg"]').click()`);
  await sleep(300);
  await go("/handlooms");
  await evaluate(`(() => { const g = document.querySelector('[role="radiogroup"][aria-label="Gadwal Saree size"]'); [...g.querySelectorAll("button")].find(b => /silk/i.test(b.textContent)).click(); })()`);
  await sleep(150);
  await evaluate(`document.querySelector('button[aria-label^="Add to bag: Gadwal Saree"]').click()`);
  await sleep(300);
  await go("/gifts");
  await evaluate(`document.querySelector('button[aria-label^="Add to bag: The Telangaanam Utsav Trunk"]').click()`);
  await sleep(300);
  const lines = (await evaluate(`JSON.parse(localStorage.getItem("telanganam_cart_v1") || "[]")`)).map((l) => l.variantId + "×" + l.qty).sort().join(", ");
  check("Cards add the chosen sizes as separate bag lines", lines === "gadwal-saree-silk×1, mutton-masala-250g×1, sakinalu-1kg×1, utsav-hamper-std×1", lines);
  await go("/cart");
  lastText = await bodyText();
  check("Bag keeps the lines after a reload", ["Mutton Masala", "Sakinalu", "Gadwal Saree", "Utsav Trunk"].every((n) => cartTextIncludes(n)));
  await evaluate(`document.querySelector('button[aria-label^="Remove Sakinalu"]').click()`);
  await sleep(300);
  const afterRemove = (await evaluate(`JSON.parse(localStorage.getItem("telanganam_cart_v1") || "[]")`)).length;
  check("Remove takes one line out of the bag", afterRemove === 3, afterRemove + " lines");
  check("Bag says cash on delivery, with no payment link", /cash on delivery/i.test(await bodyText()) && !/UPI/.test(await evaluate(`document.querySelector("main").innerText`)));
  await evaluate(`localStorage.setItem("telanganam_cart_v1", "[]")`);
  await go("/food");
  const food = await bodyText();
  check("Telangaanam Kitchen page shows masalas and pindi vantalu only", food.includes("Mutton Masala") && food.includes("Sakinalu") && !food.includes("Ikat Silk Saree"));
  check("Pindi vantalu cards carry the vegetarian mark, masala cards do not", (await evaluate(`[...document.querySelectorAll('article svg[aria-label="Vegetarian"]')].filter(s => s.closest("article").offsetParent).length`)) === 8, await evaluate(`[...document.querySelectorAll('article svg[aria-label="Vegetarian"]')].filter(s => s.closest("article").offsetParent).length`));
  await go("/food?diet=non-veg");
  check("Non-veg filter explains that the masalas are spice blends", (await bodyText()).includes("Everything in our kitchen is vegetarian"));
  await go("/food?diet=veg");
  check("Veg filter keeps every kitchen product", /1[2-9] products/.test(await bodyText()), (await bodyText()).match(/\d+ products/)?.[0]);
  await go("/handlooms");
  const loom = await bodyText();
  check("Handlooms page shows only handlooms", loom.includes("Pochampally Ikat Silk Saree") && !loom.includes("Mutton Masala"), loom.includes("Mutton Masala") ? "Mutton Masala near: " + loom.slice(Math.max(0, loom.indexOf("Mutton Masala") - 80), loom.indexOf("Mutton Masala") + 40).replace(/s+/g, " ") : "saree missing");
  // Colour and price: by link, then by tapping, then both at once
  const cardsAre = async (want) => { let n = ""; for (let i = 0; i < 20; i++) { n = await evaluate(`[...document.querySelectorAll("main article h3")].map(h => h.textContent.trim()).sort().join(", ")`); if (n === want) return true; await sleep(250); } lastText = n; return false; };
  await go("/handlooms?colour=green");
  check("A colour link shows only that colour", await cardsAre("Pochampally Ikat Cotton Saree"));
  await go("/handlooms?colour=yellow");
  await evaluate(`[...document.querySelectorAll('[role="dialog"] button[aria-pressed], main button[aria-pressed]')].find(b => b.textContent.trim() === "Over ₹10,000").click()`);
  check("Colour and price work together", (await cardsAre("Gadwal Saree")) && (await evaluate("location.search")) === "?colour=yellow&price=over-10000", await evaluate("location.search"));
  const cardShows = async (want) => { let t = ""; for (let i = 0; i < 20; i++) { t = await evaluate(`[...document.querySelectorAll("main article")].find(a => a.textContent.includes("Gadwal Saree"))?.textContent ?? ""`); if (t.includes(want)) return true; await sleep(250); } lastText = t; return false; };
  check("The card shows the price that matched, not a cheaper size", await cardShows("₹17,500"));
  await evaluate(`document.querySelector('main button[aria-label="Remove filter: Over ₹10,000"]').click()`);
  check("Without the price filter the card goes back to its first size", await cardShows("₹7,900"));
  await go("/handlooms?colour=pink&price=cheap");
  check("An unknown colour or price in a link is ignored", /5 products/.test(await bodyText()));
  await go("/gifts");
  check("Gifts page shows gift boxes", /hamper|box/i.test(await bodyText()) && !(await bodyText()).includes("Mutton Masala"));
  await go("/events");
  const ev = await bodyText();
  check("Events page leads to Catering, Festivals and Book an artist", ev.includes("Catering") && ev.includes("Festivals") && ev.includes("Book an artist"));
  await go("/catering");
  check("Old /catering address opens the new catering page", (await evaluate("location.pathname")) === "/events/catering");
  await go("/events/artists");
  await clickText("Book Dappu ensemble", "a");
  // The booking page fills the artist in after it loads; wait for it on slow connections
  let artistNotes = "";
  for (let i = 0; i < 40 && artistNotes !== "Artist: Dappu ensemble"; i++) {
    await sleep(250);
    artistNotes = await evaluate(`document.querySelector('textarea[name="notes"]')?.value ?? ""`);
  }
  check("Book an artist opens the form with the artist filled in", artistNotes === "Artist: Dappu ensemble", artistNotes);

  // 6b2. Privacy policy page and the opt-in box (never ticked for the customer)
  await go("/privacy");
  const priv = await bodyText();
  check("Privacy policy page lists data, sharing, retention and rights", ["What we collect", "Who we share it with", "How long we keep it", "Your rights", "grievance officer"].every((t) => priv.includes(t)));
  await go("/book");
  check("Enquiry form has an unticked offers box and a privacy link", await evaluate(`(() => { const b = document.querySelector('input[name="offers"]'); return Boolean(b) && !b.checked && Boolean(document.querySelector('form a[href="/privacy"]')); })()`));

  // 6c. Footer links to order tracking
  check("Footer links to Track your order", await evaluate(`Boolean(document.querySelector("footer a[href=\\"/track\\"]"))`));

  // 7. Hide a product
  await go("/admin/products");
  await evaluate(`document.querySelector('[aria-label="Show Mutton Masala in the shop"]').click()`); await sleep(1200);
  await forgetShelf();
  await go("/shop");
  check("Hidden product leaves the shop", !(await bodyText()).includes("Mutton Masala"));
  const hiddenQuote = (await fetch(BASE + "/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines: [{ variantId: "mutton-masala-100g", qty: 1 }], pincode: "500034", state: "Telangana" }) })).status;
  check("The server refuses an order for a hidden product", hiddenQuote === 422, String(hiddenQuote));
  // Back as it was, for the steps after this
  await go("/admin/products");
  await evaluate(`document.querySelector('[aria-label="Show Mutton Masala in the shop"]').click()`); await sleep(1200);
  await typeInto('input[aria-label^="Price in rupees: Mutton Masala, 100 g"]', "");
  await go("/shop/mutton-masala");
  check("Emptying the price and showing it again puts the product back", (await bodyText()).includes("₹145"));

  // 7b. The delivery charge on the product page, by PIN code
  await go("/shop/sakinalu");
  const pinBox = 'main input[autocomplete="postal-code"]';
  const pinSays = async (re) => { for (let i = 0; i < 40; i++) { if (re.test(await bodyText())) return true; await sleep(250); } return false; };
  await fill(pinBox, "400001");
  check("The product page gives the charge for a Mumbai PIN", await pinSays(/Mumbai, Maharashtra: ₹149 delivery\. Free on orders of ₹1,999 or more/));
  await fill(pinBox, "500038");
  check("The product page gives the Hyderabad charge", await pinSays(/Hyderabad, Telangana: ₹79 delivery\. Free on orders of ₹999 or more/));
  await fill(pinBox, "999999");
  check("A PIN that doesn't exist says so", await pinSays(/can't find that PIN code/));
  await fill(pinBox, "5000");
  await evaluate(`document.querySelector(${JSON.stringify(pinBox)}).dispatchEvent(new FocusEvent("focusout", { bubbles: true }))`);
  check("An unfinished PIN asks for six digits", await pinSays(/Enter a 6-digit PIN code/));

  // 8. Staff type a count, and every visitor sees it
  await go("/admin/stock");
  await sleep(1500);
  const countBox = `[...document.querySelectorAll('input[aria-label^="In stock: Chekkalu"]')][0]`;
  const typed = await evaluate(`(() => { const el = ${countBox}; if (!el || el.disabled) return false; el.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, "3"); el.dispatchEvent(new Event("input", { bubbles: true })); return true; })()`);
  await sleep(200);
  await evaluate(`${countBox}.dispatchEvent(new FocusEvent("focusout", { bubbles: true }))`);
  await sleep(1500);
  check("Staff type a count in Admin > Products and it is saved", typed && (await stockCounts())["chekkalu-250g"] === 3 && (await evaluate("location.pathname")) === "/admin/products", JSON.stringify((await stockCounts())["chekkalu-250g"]));
  await evaluate(`document.querySelector('button[aria-label^="One fewer: Chekkalu"]').click()`);
  await sleep(1500);
  check("The minus button takes one off, for a sale outside the website", (await stockCounts())["chekkalu-250g"] === 2);
  await go("/shop/chekkalu");
  check("The product page shows what staff counted", (await bodyText()).includes("Only 2 left in this size"));
  await setCount("chekkalu-250g", 0);
  await go("/shop/chekkalu");
  check("A size at 0 is sold out for everyone", (await bodyText()).includes("Sold out in this size"));
  await setCount("chekkalu-250g", null);

  // 8z. Every service page answers its common questions
  for (const [path, question] of [["/events", "Can I book food and artists together?"], ["/events/catering", "Can you just deliver the food?"], ["/events/festivals", "Can we add folk artists?"], ["/events/artists", "How do I book an artist?"]]) {
    await go(path);
    const answered = await evaluate(`(async () => { const b = [...document.querySelectorAll('section[aria-labelledby="service-questions"] button')].find(x => x.textContent.trim() === ${JSON.stringify(question)}); if (!b) return false; b.click(); await new Promise(r => setTimeout(r, 300)); return b.getAttribute("aria-expanded") === "true" && document.getElementById(b.getAttribute("aria-controls")).innerText.length > 20; })()`);
    check(`Questions open on ${path}`, answered === true);
  }

  // 9. Booking enquiry saved
  await go("/book");
  await evaluate(`(() => { const s = document.querySelector('select[name="service"]'); return s && s.options.length > 1; })()`);
  await evaluate(`(() => { const s = document.querySelector('select[name="service"]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value").set.call(s, s.options[1].value); s.dispatchEvent(new Event("change",{bubbles:true})); })()`);
  await fill('input[name="name"]', "Enquiry Tester");
  await fill('input[name="phone"]', "9876500000");
  await fill('input[name="time"]', "19:30");
  await fill('input[name="guests"]', "100");
  await fill('input[name="vegGuests"]', "70");
  await fill('input[name="nonVegGuests"]', "50");
  await clickText("Delivery only");
  await sleep(300);
  check("Delivery only offers just the serving styles that fit", (await evaluate(`[...document.querySelector('select[name="servingStyle"]').options].slice(1).map(o => o.value).join("|")`)) === "Hot handis you serve yourself|Packed corporate or home thalis");
  await evaluate(`document.querySelector('main form button[type="submit"]').click()`);
  await sleep(500);
  check("Veg and non-veg above the guest count is stopped, with the reason", (await bodyText()).includes("add up to 120, more than your 100 guests") && (await store()).enquiries.length === 0);
  await fill('input[name="nonVegGuests"]', "30");
  await sleep(200);
  await evaluate(`document.querySelector('main form button[type="submit"]').click()`);
  // The form waits for the server (POST /api/enquiry) before saving
  let enq = [];
  for (let i = 0; i < 30 && enq.length === 0; i++) { await sleep(250); enq = (await store()).enquiries; }
  check("Booking enquiry saved with a reference", enq.length === 1 && /^ENQ-/.test(enq[0].ref), enq[0]?.ref ?? "none");
  check("Server checked the enquiry and gave its reference", enq[0]?.recordedOnServer === true && /^ENQ-\d{6}-[A-Z0-9]{6}$/.test(enq[0]?.ref ?? ""), JSON.stringify({ ref: enq[0]?.ref, server: enq[0]?.recordedOnServer }));
  check("The enquiry keeps the time, veg and non-veg numbers and delivery choice", enq[0]?.time === "19:30" && enq[0]?.vegGuests === "70" && enq[0]?.nonVegGuests === "30" && enq[0]?.foodService === "Delivery only", JSON.stringify(enq[0] ?? {}).slice(0, 200));
  await evaluate(`(() => { [...document.querySelectorAll("main button")].find(b => b.textContent.trim() === "Start a new enquiry").click(); })()`);
  await sleep(300);
  await evaluate(`(() => { const s = document.querySelector('select[name="service"]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value").set.call(s, "Folk performance"); s.dispatchEvent(new Event("change",{bubbles:true})); })()`);
  await sleep(300);
  check("Booking an artist asks no food questions", await evaluate(`!document.querySelector('input[name="vegGuests"]') && Boolean(document.querySelector('input[name="time"]'))`));
  const badEnq = await fetch(BASE + "/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ service: "Telangana catering", name: "Bad Phone", phone: "12345", date: "2001-01-01" }) });
  const badEnqBody = await badEnq.json();
  check("Server refuses an enquiry with a bad phone and a past date", badEnq.status === 422 && Boolean(badEnqBody.errors?.phone) && Boolean(badEnqBody.errors?.date), badEnq.status + " " + JSON.stringify(badEnqBody.errors));
  // Server unreachable: the enquiry is still kept on this device, and the form says so
  await go("/book");
  await fake([{ match: "/api/enquiry", status: 503, body: { ok: false } }]);
  await evaluate(`(() => { const s = document.querySelector('select[name="service"]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,"value").set.call(s, s.options[1].value); s.dispatchEvent(new Event("change",{bubbles:true})); })()`);
  await fill('input[name="name"]', "Offline Tester");
  await fill('input[name="phone"]', "9876511111");
  await sleep(200);
  await evaluate(`document.querySelector('main form button[type="submit"]').click()`);
  let offline = [];
  for (let i = 0; i < 30 && offline.length < 2; i++) { await sleep(250); offline = (await store()).enquiries; }
  check("Server down: enquiry kept on this device and the form says so", offline.length === 2 && offline[0].recordedOnServer === false && (await bodyText()).includes("could not be reached"), JSON.stringify({ n: offline.length, server: offline[0]?.recordedOnServer }));
  await fake([]);
  await go("/admin/enquiries");
  check("Enquiry shows in staff admin", (await bodyText()).includes("Enquiry Tester"));

  // 9b. More than two sarees fit in the bag (stock no longer starts at 1–3)
  await setCount("ikat-silk-saree-std", 20);
  await evaluate(`localStorage.setItem("telanganam_cart_v1", "[]")`);
  await go("/shop/ikat-silk-saree");
  for (let i = 0; i < 5; i++) { await evaluate(`document.querySelector('button[aria-label="Increase quantity"]')?.click()`); await sleep(80); }
  await clickText("Add to bag"); await sleep(400);
  const sareeQty = (await evaluate(`JSON.parse(localStorage.getItem("telanganam_cart_v1") || "[]")`)).find((l) => l.variantId === "ikat-silk-saree-std")?.qty ?? 0;
  check("Six sarees go in the bag", sareeQty === 6, `${sareeQty} in bag`);

  // 9c. The bag stops at stock and says so when stock drops
  await setCount("ikat-silk-saree-std", 7);
  await go("/cart");
  for (let i = 0; i < 3; i++) { await evaluate(`document.querySelector('button[aria-label^="Increase quantity of"]')?.click()`); await sleep(120); }
  const capped = (await evaluate(`JSON.parse(localStorage.getItem("telanganam_cart_v1"))`))[0]?.qty;
  check("Bag + button stops at the stock (7)", capped === 7, `${capped} in bag`);
  await setCount("ikat-silk-saree-std", 2);
  await go("/cart");
  check("Bag says Only 2 left when stock drops", (await bodyText()).includes("Only 2 left."));
  await clickText("Change to 2"); await sleep(300);

  // 9d. WELCOME10 is once per mobile number
  await go("/checkout");
  await fill('input[autocomplete="tel"]', "9876543210");
  await openSummary();
  await fill("#coupon", "WELCOME10");
  await clickText("Apply"); await sleep(300);
  check("WELCOME10 refused for a mobile that already used it", (await bodyText()).includes("already been used with this mobile number"));
  await evaluate(`localStorage.setItem("telanganam_cart_v1", "[]")`);

  // 9e. An order left unpaid past the payment window is cancelled on the customer's device
  await evaluate(`(() => {
    const s = JSON.parse(localStorage.getItem("telanganam_store_v1"));
    s.orders.push({ number: "TLG-OLD-UNPAID", createdAt: new Date(Date.now() - 25 * 3600e3).toISOString(),
      customer: { name: "Old", phone: "9000000000", email: "", address: "x", city: "Hyderabad", state: "Telangana", pincode: "500038", zone: "hyderabad" },
      giftNote: "", items: [{ productId: "ikat-silk-saree", slug: "ikat-silk-saree", variantId: "ikat-silk-saree-std", name: "Saree", te: "", image: "", variantLabel: "", sku: "", hsn: "5007", gstRate: 5, qty: 2, unitPrice: 12500, batches: [] }],
      subtotal: 25000, couponCode: null, discount: 0, shipping: 0, total: 25000, status: "placed", payment: "pending", courier: "", awb: "", returnRequest: null, staffNotes: [], history: [] });
    localStorage.setItem("telanganam_store_v1", JSON.stringify(s));
  })()`);
  await go("/admin/orders");
  await sleep(500);
  const stale = (await store()).orders.find((o) => o.number === "TLG-OLD-UNPAID");
  check("Unpaid order cancelled after 24 hours", stale?.status === "cancelled", stale?.status);

  // 9f. Desktop header (one white row): search, mega panel, Escape, pinned
  await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await go("/");
  const row = await evaluate(`(() => { const x = (s) => document.querySelector(s).getBoundingClientRect(); const logo = x('header a[href="/"]'), nav = x('nav[aria-label="Primary navigation"]'), bag = x('header [data-bag-target]'); return [logo.left < 60, nav.left > logo.right, Math.abs((nav.left + nav.right) / 2 - innerWidth / 2) < 40, bag.left > nav.right, innerWidth - bag.right < 60].join(); })()`);
  check("Desktop header: logo far left, menu in the centre, bag far right", row === "true,true,true,true,true", row);
  await evaluate(`document.querySelector('button[aria-label="Search products"]').click()`);
  await sleep(300);
  await fill("#site-search", "sakinalu");
  await sleep(300);
  check("Desktop search opens from the header and suggests Sakinalu", await evaluate(`Boolean(document.querySelector('[role="dialog"] a[href="/shop/sakinalu"]'))`));
  await evaluate(`document.querySelector('button[aria-label="Close search"]').click()`);
  await sleep(200);
  await evaluate(`[...document.querySelectorAll('nav[aria-label="Primary navigation"] [data-nav-item] > button')].find(b => b.textContent.includes("Telangaanam Kitchen")).click()`);
  await sleep(300);
  const panel = await evaluate(`(() => { const b = [...document.querySelectorAll('nav[aria-label="Primary navigation"] [data-nav-item] > button')].find(b => b.textContent.includes("Telangaanam Kitchen")); const p = document.getElementById(b.getAttribute("aria-controls")); return b.getAttribute("aria-expanded") + ":" + (!p.hidden) + ":" + Boolean(p.querySelector('a[href="/food?category=masalas"]')) + ":" + Boolean(p.querySelector("img")) + ":" + Boolean(p.querySelector('a[href="/food"]')); })()`);
  check("Kitchen menu panel opens with its links, a photo and Shop all", panel === "true:true:true:true:true", panel);
  await evaluate(`[...document.querySelectorAll('nav[aria-label="Primary navigation"] [data-nav-item] > button')].find(b => b.textContent.includes("Telangaanam Kitchen")).focus()`);
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await sleep(200);
  check("Escape closes the panel and keeps focus on its button", await evaluate(`document.activeElement.getAttribute("aria-expanded") === "false" && document.activeElement.textContent.includes("Telangaanam Kitchen")`));
  // Product row arrows (reduced motion on, so the row jumps instead of gliding)
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await go("/");
  // Click until the row moves: the arrow can render before the page is wired up
  let hadNext = false;
  for (let i = 0; i < 10; i++) {
    hadNext = await evaluate(`(() => { const b = document.querySelector('#handlooms button[aria-label^="Next"]'); if (!b) return false; b.click(); return true; })()`);
    await sleep(500);
    if (await evaluate(`document.querySelector("#handlooms ul.snap-x")?.scrollLeft > 0`)) break;
  }
  // The Previous arrow renders after the scroll settles; give slow connections time
  for (let i = 0; i < 15 && !(await evaluate(`Boolean(document.querySelector('#handlooms button[aria-label^="Previous"]'))`)); i++) await sleep(200);
  const rowState = await evaluate(`(() => { const u = document.querySelector("#handlooms ul.snap-x"); return Math.round(u.scrollLeft) + ":" + Boolean(document.querySelector('#handlooms button[aria-label^="Previous"]')) + ":" + u.children.length + ":" + u.clientWidth + "/" + u.scrollWidth + ":" + innerWidth + ":" + location.pathname; })()`);
  check("Next arrow moves the handloom row and a Previous arrow appears", hadNext && Number(rowState.split(":")[0]) > 0 && rowState.split(":")[1] === "true", "next button " + hadNext + " | " + rowState);
  await send("Emulation.setEmulatedMedia", { features: [] });

  // Wishlist: heart on a card, count in the header, the wishlist page
  await evaluate(`localStorage.removeItem("telanganam_wishlist_v1")`);
  await go("/food");
  await evaluate(`document.querySelector('button[aria-label="Save Sakinalu to wishlist"]').click()`);
  await sleep(300);
  const wish = await evaluate(`localStorage.getItem("telanganam_wishlist_v1") + " | " + Boolean(document.querySelector('header a[href="/wishlist"][aria-label^="Wishlist, 1 item"]')) + " | " + document.querySelector('button[aria-label="Save Sakinalu to wishlist"]')?.getAttribute("aria-pressed")`);
  check("Heart saves Sakinalu and the header shows 1", wish === '["sakinalu"] | true | true', wish);
  await go("/wishlist");
  const wl = await bodyText();
  check("Wishlist page lists the saved product", wl.includes("Your wishlist (1)") && wl.includes("Sakinalu"));
  await evaluate(`document.querySelector('button[aria-label="Save Sakinalu to wishlist"]').click()`);
  await sleep(300);
  check("Removing it empties the wishlist", (await bodyText()).includes("Nothing saved yet"));
  await go("/");
  await evaluate("void window.scrollTo({ top: 1500, behavior: 'instant' })"); await sleep(300);
  const navTop = await evaluate(`Math.round(document.querySelector("header").getBoundingClientRect().top) + "/" + Math.round(document.querySelector('nav[aria-label="Primary navigation"]').getBoundingClientRect().bottom)`);
  check("The header, menu included, stays pinned at the top when scrolling", navTop.startsWith("0/") && Number(navTop.split("/")[1]) > 0 && Number(navTop.split("/")[1]) < 120, `header top/menu bottom ${navTop}px`);
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

  // 9g. Server price check and PIN backup, with faked server answers
  const quoteRes = await fetch(BASE + "/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines: [{ variantId: "mutton-masala-100g", qty: 4, unitPrice: 1 }], pincode: "500038", state: "Telangana", couponCode: "WELCOME10" }) });
  const quote = await quoteRes.json();
  check("Server quote re-prices from the catalogue (ignores a sent price)", quote.ok && quote.subtotal === 580 && quote.discount === 58 && quote.total === 601, JSON.stringify({ subtotal: quote.subtotal, total: quote.total }));
  const badQuote = await fetch(BASE + "/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines: [{ variantId: "nope", qty: 1 }], pincode: "500038" }) });
  check("Server quote refuses an unknown item", badQuote.status === 422, "status " + badQuote.status);
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await evaluate(`localStorage.setItem("telanganam_cart_v1", JSON.stringify([{ productId: "sakinalu", slug: "sakinalu", name: "Sakinalu", te: "", image: "/images/sakinalu.jpg", variantId: "sakinalu-500g", variantLabel: "500 g pack", unitLabel: "pack", price: 330, qty: 1 }]))`);
  await fake([{ match: "/api/pincode", status: 503, body: { status: "unavailable" } }]);
  await go("/checkout");
  const cityState = () => evaluate(`document.querySelector('input[autocomplete="address-level2"]').value + " / " + document.querySelector('select[autocomplete="address-level1"]').value`);
  await fill('input[autocomplete="postal-code"]', "500038");
  for (let i = 0; i < 20 && (await cityState()) !== "Hyderabad / Telangana"; i++) await sleep(250);
  check("India Post down: a Hyderabad PIN still fills Hyderabad, Telangana", (await cityState()) === "Hyderabad / Telangana", await cityState());
  await fill('input[autocomplete="address-level2"]', "");
  await evaluate(`(() => { const s = document.querySelector('select[autocomplete="address-level1"]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, ""); s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
  await fill('input[autocomplete="postal-code"]', "560001");
  for (let i = 0; i < 20 && !(await cityState()).endsWith("Karnataka"); i++) await sleep(250);
  check("India Post down: PIN 560001 still fills the state Karnataka", (await cityState()) === " / Karnataka", await cityState());
  // A server price that differs from the page blocks the order
  await fake([{ match: "/api/quote", status: 200, body: { ok: true, lines: [], subtotal: 999, couponCode: null, discount: 0, zone: "india", shipping: 0, total: 999, tax: {} } }]);
  await fill('input[autocomplete="given-name"]', "Price Check");
  await fill('input[autocomplete="tel"]', "9000011111");
  await fill('input[autocomplete="address-line1"]', "House 9, Road 9");
  await fill('input[autocomplete="address-level2"]', "Bengaluru");
  const ordersBefore = (await store()).orders.length;
  await toPayment(); await clickText("Place order"); await sleep(1500);
  const blockedText = await bodyText();
  check("A changed server price blocks the order and says so", (await store()).orders.length === ordersBefore && blockedText.includes("Prices have changed"), blockedText.match(/Prices have changed[^.]*\./)?.[0] ?? "no message");
  await fake([]);
  await evaluate(`localStorage.setItem("telanganam_cart_v1", "[]")`);

  // 9i. Tracking link on another device, a changed link, staff adding the
  // order from the link; bag total and wishlist count with stale data
  const savedStore = await evaluate(`localStorage.getItem("telanganam_store_v1")`);
  // "Another device": the same browser with no orders saved
  await evaluate(`(() => { const s = JSON.parse(localStorage.getItem("telanganam_store_v1")); s.orders = []; localStorage.setItem("telanganam_store_v1", JSON.stringify(s)); })()`);
  await go(`/track?r=${receipt}`);
  let linkText = "";
  for (let i = 0; i < 30 && !linkText.includes("opened from your tracking link"); i++) { await sleep(250); linkText = await bodyText(); }
  check("Tracking link opens the order on a device that never saw it", linkText.includes("opened from your tracking link") && linkText.includes(orderNo) && linkText.includes("Mutton Masala"), linkText.includes(orderNo) ? "found" : linkText.slice(0, 120));
  if (LOCAL_RUN) {
    // Staff shipped this order in step 5
    check("The tracking link shows Shipped with its tracking number", linkText.includes("AWB123456") && linkText.includes("Cash received") && !linkText.includes("Awaiting payment"), linkText.match(/Sent with[^.]*/)?.[0]?.slice(0, 80) ?? "not shown");
    check("A shipped order offers no cancel button", !linkText.includes("Cancel this order"));
    const late = await fetch(BASE + "/api/order-request", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ type: "cancel", token: receipt }) });
    check("The server refuses to cancel a shipped order", late.status === 409, "status " + late.status);
  }
  const changedLink = receipt.slice(0, 30) + (receipt[30] === "A" ? "B" : "A") + receipt.slice(31);
  await go(`/track?r=${changedLink}`);
  let badText = "";
  for (let i = 0; i < 30 && !badText.includes("not valid"); i++) { await sleep(250); badText = await bodyText(); }
  check("A changed tracking link does not open", badText.includes("not valid") && !badText.includes(orderNo));
  const dropOrders = () => evaluate(`(() => { const s = JSON.parse(localStorage.getItem("telanganam_store_v1")); s.orders = []; s.enquiries = []; localStorage.setItem("telanganam_store_v1", JSON.stringify(s)); })()`);
  if (LOCAL_RUN) {
    // A device that never saw the order still lists it, and says so when the
    // orders can't be loaded
    await dropOrders();
    await fake([{ match: "/api/staff/orders", status: 503, body: { ok: false } }]);
    await go("/admin/orders");
    let down = "";
    for (let i = 0; i < 30 && !down.includes("could not be loaded"); i++) { await sleep(250); down = await bodyText(); }
    check("Admin says when the orders can't be loaded", down.includes("could not be loaded") && !down.includes("No orders yet"));
    await fake([]);
    await clickText("Try again");
    let listed = "";
    for (let i = 0; i < 30 && !listed.includes(orderNo); i++) { await sleep(250); listed = await bodyText(); }
    check("Orders reach Admin on another device by themselves", listed.includes(orderNo));
    await go("/admin/enquiries");
    const waitText = async (text) => { let t = ""; for (let i = 0; i < 40 && !t.includes(text); i++) { await sleep(250); t = await bodyText(); } return t; };
    const inAdmin = await waitText("Enquiry Tester");
    check("Enquiries sent to the website reach Admin", inAdmin.includes("Enquiry Tester") && (await store()).enquiries.length === 0, inAdmin.includes("Enquiry Tester") ? "listed on a device that never saw it" : "not listed");
    check("Admin shows no made-up bookings", !/Ananya Reddy|TechVerve|EVT-20/.test(inAdmin));
    // Status and a note are saved on the server, so they survive a reload
    await evaluate(`(() => { const s = document.querySelector('select[aria-label^="Status of ENQ-"]'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, "called"); s.dispatchEvent(new Event("change", { bubbles: true })); })()`);
    await waitText("updated");
    await sleep(500);
    await fill('input[aria-label^="Staff note for ENQ-"]', "Wants a tasting first");
    await clickText("Add note");
    await waitText("· Wants a tasting first");
    await go("/admin/bookings");
    const later = await waitText("· Wants a tasting first");
    check("Status and notes on an enquiry are kept on the server", later.includes("· Wants a tasting first") && (await evaluate(`document.querySelector('select[aria-label^="Status of ENQ-"]')?.value`)) === "called" && (await evaluate("location.pathname")) === "/admin/enquiries");
    await fake([{ match: "/api/staff/enquiries", status: 503, body: { ok: false } }]);
    await go("/admin/enquiries");
    const enqDown = await waitText("could not be loaded");
    check("Admin says when the enquiries can't be loaded", enqDown.includes("could not be loaded") && !enqDown.includes("No enquiries yet"));
    await fake([]);
  }
  // Reviews: written from the order's tracking link, approved by staff.
  // Only on the local test server, so the live site gets no test reviews.
  if (LOCAL_RUN) {
    const post = (body) => fetch(BASE + "/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    await go(`/review?r=${receipt}&p=mutton-masala`);
    let form = "";
    for (let i = 0; i < 30 && !form.includes("Your review of"); i++) { await sleep(250); form = await bodyText(); }
    check("Review page opens from the order's tracking link", form.includes("Your review of") && form.includes("Verified buyer"));
    await clickText("Send review"); await sleep(300);
    check("An empty review is stopped with notes", (await bodyText()).includes("Choose a star rating"));
    await evaluate(`(() => { document.querySelector('input[name="rating"][value="5"]').click(); document.querySelector('input[name="aspect-taste"][value="5"]').click(); document.querySelectorAll('input[name="recommend"]')[0].click(); })()`);
    await fill('input[name="title"]', "Tastes like home");
    await fill('textarea[name="body"]', "Roasted and ground well. My mutton curry tasted like my mother's.");
    await sleep(200);
    await clickText("Send review");
    let sent = "";
    for (let i = 0; i < 30 && !sent.includes("Thank you for reviewing"); i++) { await sleep(250); sent = await bodyText(); }
    check("Verified buyer's review is sent for approval", sent.includes("once our team has checked it"));
    const again = await post({ token: receipt, productId: "mutton-masala", rating: 5, title: "Again", body: "Second review of the same thing from the same order.", recommend: true, name: "Asha" });
    check("One review per product per order", again.status === 409, "status " + again.status);
    const notBought = await post({ token: receipt, productId: "ikat-dupatta", rating: 5, title: "Lovely", body: "Never bought this but writing anyway to test it.", recommend: true, name: "Asha" });
    const noLink = await post({ productId: "mutton-masala", rating: 5, title: "Fake", body: "A review without any order behind it at all.", recommend: true, name: "Fake" });
    check("Reviews without a purchase are refused", notBought.status === 403 && noLink.status === 403, notBought.status + " / " + noLink.status);
    const before = await (await fetch(BASE + "/api/reviews?product=mutton-masala")).json();
    check("A review is not shown before staff approve it", before.ok && before.reviews.length === 0, before.reviews?.length + " shown");
    const noKey = await fetch(BASE + "/api/reviews/admin");
    check("Approving reviews needs the staff key", noKey.status === 401, "status " + noKey.status);
    await go("/admin/reviews");
    let adminText = "";
    for (let i = 0; i < 30 && !adminText.includes("Tastes like home"); i++) { await sleep(250); adminText = await bodyText(); }
    await fill("main textarea", "Thank you! Try it in our bagara annam too.");
    await clickText("Approve and publish");
    let after = { reviews: [] };
    for (let i = 0; i < 30 && after.reviews.length === 0; i++) { await sleep(250); after = await (await fetch(BASE + "/api/reviews?product=mutton-masala")).json(); }
    check("Staff approve it with a reply and it is published", after.reviews.length === 1 && after.reviews[0].reply?.text.startsWith("Thank you") && !JSON.stringify(after).includes(orderNo), JSON.stringify(after.reviews[0] ?? {}).slice(0, 100));
    await go("/shop/mutton-masala");
    let pdpReviews = "";
    for (let i = 0; i < 30 && !pdpReviews.includes("Tastes like home"); i++) { await sleep(250); pdpReviews = await bodyText(); }
    check("Product page shows the review summary and the review", pdpReviews.includes("5.0") && pdpReviews.includes("1 verified review") && pdpReviews.includes("Verified buyer") && pdpReviews.includes("Reply from Telangaanam"));
  }
  // Cancelling from the tracking link: only once the shop's server has it,
  // then the link shows it as cancelled on any other device too. Only on the
  // local test server, so the live inbox gets no test requests.
  if (LOCAL_RUN) {
    const waitFor = async (words) => { let t = ""; for (let i = 0; i < 40 && !t.includes(words); i++) { await sleep(250); t = await bodyText(); } return t; };
    await dropOrders();
    // An order of its own: the one above has shipped
    const cancelNo = orderNo.replace(/[A-Z0-9]{3}$/, "ZZZ");
    const packs = async () => (await stockCounts())["mutton-masala-100g"];
    const packsBefore = await packs();
    const { token: cancelLink } = await placeDirect(cancelNo);
    const packsHeld = await packs();
    await fake([{ match: "/api/order-request", status: 503, body: { ok: false } }]);
    await go(`/track?r=${cancelLink}`);
    await waitFor("Cancel this order");
    await clickText("Cancel order"); await sleep(300);
    await clickText("Yes, cancel order");
    const refused = await waitFor("isn't cancelled yet");
    check("A cancel the server could not save is not shown as done", refused.includes("isn't cancelled yet") && !refused.includes("is cancelled, and") && !(await store()).orders.some((o) => o.status === "cancelled"));
    await fake([]);
    await clickText("Yes, cancel order");
    const done = await waitFor("your cancellation has reached us");
    const cancelled = (await store()).orders.find((o) => o.number === cancelNo);
    check("Customer cancels from the tracking link", done.includes("your cancellation has reached us") && !done.includes("Cancel this order") && cancelled?.status === "cancelled", cancelled?.status ?? "not saved");
    check("The cancelled order's pack goes back into stock", packsHeld === packsBefore - 1 && (await packs()) === packsBefore, `${packsBefore} → ${packsHeld} → ${await packs()}`);
    const inbox = await (await fetch(BASE + "/api/staff/inbox", { headers: { "x-staff-key": STAFF_KEY } })).json();
    check("The cancellation is in the shop's inbox", inbox.requests?.some((r) => r.payload.number === cancelNo && r.payload.type === "cancel" && r.payload.verified === true), (inbox.requests?.length ?? "no") + " request(s)");
    // A page left open while staff send the parcel still has its cancel button
    const openNo = orderNo.replace(/[A-Z0-9]{3}$/, "YYY");
    const { token: openLink } = await placeDirect(openNo);
    await go(`/track?r=${openLink}`);
    await waitFor("Cancel this order");
    for (const [rev, change] of [{ action: "paid" }, { action: "shipped", courier: "Ravi", awb: "" }].entries()) {
      await fetch(BASE + "/api/staff/orders", { method: "POST", headers: { "x-staff-key": STAFF_KEY, "content-type": "application/json" }, body: JSON.stringify({ number: openNo, rev, ...change }) });
    }
    await clickText("Cancel order"); await sleep(300);
    await clickText("Yes, cancel order");
    const tooLate = await waitFor("Sent with Ravi");
    check("Cancelling on a page left open says it was sent, and shows it", tooLate.includes("already been sent") && tooLate.includes("Sent with Ravi") && !tooLate.includes("Cancel this order"), (await staffOrder(openNo))?.status ?? "not found");
    await dropOrders();
    await go(`/track?r=${cancelLink}`);
    const elsewhere = await waitFor("You cancelled order");
    check("A cancelled unpaid order no longer asks for payment", elsewhere.includes("Nothing to pay") && !elsewhere.includes("Awaiting payment"));
    check("The link shows the order as cancelled on another device", elsewhere.includes("You cancelled order") && !elsewhere.includes("Cancel this order"));
  }
  await evaluate(`localStorage.setItem("telanganam_store_v1", ${JSON.stringify(savedStore)})`);
  // Bag with a withdrawn item, a repeated line and broken entries
  // A saree with stock set here, so earlier steps can't have sold it out
  await setCount("ikat-silk-saree-std", 20);
  await evaluate(`(() => { const s = JSON.parse(localStorage.getItem("telanganam_store_v1")); s.hiddenProducts = s.hiddenProducts.filter((p) => p !== "ikat-silk-saree"); localStorage.setItem("telanganam_store_v1", JSON.stringify(s)); })()`);
  const saree = (await store()).priceOverrides?.["ikat-silk-saree-std"] ?? 12500;
  await evaluate(`localStorage.setItem("telanganam_cart_v1", JSON.stringify([
    { productId: "ikat-silk-saree", slug: "ikat-silk-saree", name: "Pochampally Ikat Silk Saree", te: "", image: "/images/ikat-silk-saree.jpg", variantId: "ikat-silk-saree-std", variantLabel: "6.2 m", unitLabel: "saree", price: 12500, qty: 2 },
    { productId: "old", slug: "old", name: "Old Item", te: "", image: "/images/ikat-silk-saree.jpg", variantId: "old-item-1kg", variantLabel: "1 kg", unitLabel: "pack", price: 999, qty: 1 },
    { variantId: "ikat-silk-saree-std", qty: 1, price: 12500 },
    { variantId: "", qty: 5 }, null, "junk", { variantId: "x", qty: -2 }
  ]))`);
  await go("/cart");
  const bagText = await bodyText();
  const shown = Number((bagText.match(/Subtotal(?: \(\d+ items?\))?\s*₹([\d,]+)/) || [])[1]?.replace(/,/g, "") ?? NaN);
  check("Bag total leaves out a withdrawn item and says so", shown === saree * 3 && bagText.includes("No longer available") && bagText.includes("are not in this total"), "subtotal " + shown + ", expected " + saree * 3);
  await evaluate(`localStorage.setItem("telanganam_cart_v1", "[]")`);
  await evaluate(`localStorage.setItem("telanganam_wishlist_v1", JSON.stringify(["no-such-product", "ikat-silk-saree"]))`);
  await go("/");
  const heart = await evaluate(`document.querySelector('header a[aria-label^="Wishlist"]')?.getAttribute("aria-label")`);
  check("Wishlist count leaves out products no longer sold", heart === "Wishlist, 1 item", heart);
  await evaluate(`localStorage.setItem("telanganam_wishlist_v1", "[]")`);

  // 9i2. The last packs go to someone else while checkout is open
  await setCount("sakinalu-500g", 5);
  await evaluate(`localStorage.setItem("telanganam_cart_v1", JSON.stringify([{ variantId: "sakinalu-500g", qty: 3 }])); sessionStorage.removeItem("telanganam_checkout_key")`);
  await go("/checkout");
  await fill('input[autocomplete="given-name"]', "Late Test");
  await fill('input[autocomplete="tel"]', "9876512345");
  await fill('input[autocomplete="postal-code"]', "500038");
  for (let i = 0; i < 40 && (await evaluate(`document.querySelector('input[autocomplete="address-level2"]')?.value`)) !== "Hyderabad"; i++) await sleep(250);
  await fill('input[autocomplete="address-line1"]', "Flat 9, Road 1");
  await setCount("sakinalu-500g", 1);
  const lateBefore = (await store()).orders.length;
  await toPayment(); await clickText("Place order");
  await sleep(2500);
  const lateText = await bodyText();
  check("Checkout says what is left when stock went meanwhile, and keeps the bag", lateText.includes("Your order isn't placed") && lateText.includes("only 1 left") && (await store()).orders.length === lateBefore && (await evaluate(`JSON.parse(localStorage.getItem("telanganam_cart_v1"))[0]?.qty`)) === 3 && (await stockCounts())["sakinalu-500g"] === 1, lateText.match(/Your order isn't placed[^\n]{0,120}/)?.[0] ?? "no message");
  await setCount("sakinalu-500g", null);

  // 9i3. The shop is not open yet ("Opening soon"): look, but no orders
  await evaluate(`localStorage.setItem("telanganam_cart_v1", JSON.stringify([{ variantId: "sakinalu-500g", qty: 1 }]))`);
  await fake([{ match: "/api/stock", status: 200, body: { ok: true, open: false, counts: {} } }]);
  await go("/shop/sakinalu");
  await sleep(1000);
  const closedProduct = await evaluate(`[...document.querySelectorAll("main button")].map((b) => ({ t: b.innerText.trim().toLowerCase(), off: b.disabled || b.getAttribute("aria-disabled") === "true" }))`);
  check("While closed, the product page says Opening soon and can't add", closedProduct.some((b) => b.t === "opening soon" && b.off) && !closedProduct.some((b) => /^(add to bag|buy now)/.test(b.t)), JSON.stringify(closedProduct.map((b) => b.t)).slice(0, 200));
  check("While closed, the page does not claim to be in stock", !/in stock/i.test(await bodyText()));
  await go("/food");
  await sleep(1000);
  const closedCards = await evaluate(`[...document.querySelectorAll(".product-card .card-pill button")].map((b) => b.innerText.trim().toLowerCase() + "/" + b.getAttribute("aria-disabled"))`);
  check("While closed, every product card says Opening soon", closedCards.length > 3 && closedCards.every((t) => t === "opening soon/true"), closedCards.slice(0, 3).join(", "));
  await go("/cart");
  await sleep(800);
  const closedBag = await bodyText();
  check("While closed, the bag is kept but has no way to order", closedBag.includes("We aren't taking orders yet") && closedBag.includes("Sakinalu") && (await evaluate(`document.querySelectorAll('main a[href="/checkout"]').length`)) === 0 && !/order on whatsapp/i.test(closedBag));
  await go("/checkout");
  await sleep(800);
  check("While closed, checkout has no order form", (await bodyText()).includes("We aren't taking orders yet") && (await evaluate(`document.querySelectorAll("main form").length`)) === 0);
  await fake([]);
  await go("/shop/sakinalu");
  await sleep(1000);
  check("Once open again, Add to bag is back", /add to bag/i.test(await bodyText()) && !/opening soon/i.test(await bodyText()));

  // 9j. Checkout from outside India: postcode instead of PIN, phone with
  // country code, delivery charge confirmed later, no GST, "≈" prices
  await evaluate(`localStorage.setItem("telanganam_cart_v1", JSON.stringify([{ variantId: "sakinalu-500g", qty: 1 }])); sessionStorage.removeItem("telanganam_checkout_key")`);
  await go("/checkout");
  const setSelect = (selector, value) => evaluate(`(() => { const s = document.querySelector(${JSON.stringify(selector)}); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, ${JSON.stringify(value)}); s.dispatchEvent(new Event("change", { bubbles: true })); return s.value; })()`);
  check("Checkout offers a country choice, India first", (await evaluate(`(() => { const s = document.querySelector('select[autocomplete="country"]'); return s && s.value === "IN" && s.options.length > 5; })()`)) === true);
  await setSelect('select[autocomplete="country"]', "AE");
  await sleep(300);
  await openSummary();
  const abroadText = await bodyText();
  check("Choosing the UAE asks for a postcode, drops the state list and explains the delivery charge", abroadText.includes("Postcode or ZIP") && abroadText.includes("Delivery to United Arab Emirates") && abroadText.includes("confirms it with you on WhatsApp") && !abroadText.includes("Choose state") && abroadText.includes("No GST: export of goods"), abroadText.slice(0, 80));
  check("Prices switch to a dirham guide beside the rupee total", /≈\s*AED/.test(abroadText) && (await evaluate(`localStorage.getItem("telanganam_currency_v1")`)) === "AED", abroadText.match(/≈[^\n]{0,20}/)?.[0] ?? "no ≈");
  await fill('input[autocomplete="given-name"]', "Fatima Test");
  await fill('input[autocomplete="tel"]', "9876543210");
  await fill('input[autocomplete="postal-code"]', "00000");
  await fill('input[autocomplete="address-level2"]', "Dubai");
  await fill('input[autocomplete="address-line1"]', "Villa 12, Al Barsha");
  await sleep(400);
  check("An Indian 10-digit number is not enough abroad", (await bodyText()).includes("Enter your number with the country code"));
  await fill('input[autocomplete="tel"]', "+971 50 123 4567");
  const abroadBefore = (await store()).orders.length;
  await sleep(1500);
  const abroadPay = await bodyText();
  check("Abroad without online payment: no cash on delivery, says why, places nothing", abroadPay.includes("Online payment isn't open yet") && !abroadPay.includes("Cash on delivery") && !(await evaluate(`[...document.querySelectorAll("button")].some((b) => b.textContent.startsWith("Place order"))`)) && (await store()).orders.length === abroadBefore, abroadPay.slice(0, 80));
  // The same order with online payment on: a pretend Razorpay that pays when told
  await fake([
    { match: "/api/payments/razorpay/verify", status: 200, body: { ok: true } },
    { match: "/api/payments/razorpay", status: 200, body: { enabled: true, keyId: "rzp_test_x", ok: true, rzpOrderId: "order_x", amount: 1 } },
    { match: "/api/receipt", status: 200, body: { ok: true, token: "x".repeat(60), check: "verified" } },
  ]);
  // In place before the page loads: checkout fetches Razorpay as soon as card is picked
  const pretend = await send("Page.addScriptToEvaluateOnNewDocument", { source: `window.__on = {}; window.Razorpay = class { on(e, f) { window.__on[e] = f; } once() {} createPayment(p) { window.__pay = p; window.__opened = (window.__opened ?? 0) + 1; } }; const add = Node.prototype.appendChild; HTMLHeadElement.prototype.appendChild = function (n) { if (!/razorpay\\.js$/.test(n.src ?? "")) return add.call(this, n); setTimeout(() => n.onload(), 0); return n; };` });
  await go("/checkout");
  await setSelect('select[autocomplete="country"]', "AE");
  await sleep(300);
  await fill('input[autocomplete="given-name"]', "Fatima Test");
  await fill('input[autocomplete="tel"]', "+971 50 123 4567");
  await fill('input[autocomplete="postal-code"]', "00000");
  await fill('input[autocomplete="address-level2"]', "Dubai");
  await fill('input[autocomplete="address-line1"]', "Villa 12, Al Barsha");
  await sleep(800);
  const cards = await evaluate(`[...document.querySelectorAll('input[name="pay-method"]')].map((r) => r.value).join()`);
  check("Abroad with online payment: cards only", cards === "credit,debit", cards);
  await clickText("Pay now"); await sleep(300);
  check("An empty card is asked for before anything opens", (await bodyText()).includes("Enter your card number.") && !(await evaluate("window.__opened")));
  await fill("#card-number", "4100280000001007"); await fill("#card-expiry", "1230"); await fill("#card-cvv", "123"); await fill("#card-name", "Fatima Test");
  await clickText("Pay now");
  // These clicks are not real taps, so the page asks for one more
  const toBank = async (n) => { for (let i = 0; i < 60 && (await evaluate("window.__opened ?? 0")) < n; i++) { await evaluate(`[...document.querySelectorAll("button")].find((b) => b.textContent.trim() === "Continue to your bank")?.click()`); await sleep(150); } };
  await toBank(1);
  check("The card goes straight to Razorpay", (await evaluate(`window.__pay["card[number]"] + window.__pay.order_id`)) === "4100280000001007order_x");
  await evaluate(`window.__on["payment.error"]({ error: { description: "Payment processing cancelled by user" } })`); await sleep(400);
  check("Closing the payment window places nothing and keeps the bag", (await bodyText()).includes("Payment not completed.") && (await store()).orders.length === abroadBefore && (await evaluate(`JSON.parse(localStorage.getItem("telanganam_cart_v1")).length`)) === 1);
  await clickText("Pay now");
  await toBank(2);
  await evaluate(`window.__on["payment.success"]({ razorpay_order_id: "order_x", razorpay_payment_id: "pay_x", razorpay_signature: "s" })`);
  for (let i = 0; i < 40 && !(await evaluate("location.pathname")).startsWith("/order"); i++) await sleep(250);
  await sleep(800);
  const abroadOrder = (await store()).orders[0];
  check("The overseas order is saved as an export with no GST and the charge to be confirmed", abroadOrder && abroadOrder.customer.zone === "international" && abroadOrder.customer.country === "AE" && abroadOrder.customer.phone === "+971501234567" && abroadOrder.shipping === 0 && abroadOrder.tax?.kind === "export" && abroadOrder.tax.igst === 0 && abroadOrder.total === abroadOrder.subtotal - abroadOrder.discount && abroadOrder.payment === "paid", JSON.stringify({ total: abroadOrder?.total, tax: abroadOrder?.tax?.kind, payment: abroadOrder?.payment }));
  check("The server verified the overseas order's price", abroadOrder?.priceCheck?.status === "verified", JSON.stringify(abroadOrder?.priceCheck));
  const abroadPage = await bodyText();
  check("The order page shows the country and the WhatsApp delivery charge", abroadPage.includes("United Arab Emirates") && abroadPage.includes("Confirmed on WhatsApp") && abroadPage.includes("No GST") && abroadPage.includes("received. Thank you!"), abroadPage.slice(0, 80));
  await fake([]);
  if (pretend?.identifier) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: pretend.identifier });
  // Fresh sweets cannot go abroad
  await evaluate(`localStorage.setItem("telanganam_cart_v1", JSON.stringify([{ variantId: "ariselu-500g", qty: 1 }]))`);
  await go("/checkout");
  await setSelect('select[autocomplete="country"]', "AE");
  await sleep(300);
  check("A fresh sweet is marked as India-only when the country is abroad", (await bodyText()).includes("Delivered within India only"));
  await evaluate(`localStorage.setItem("telanganam_currency_v1", "INR")`);

  // 9h. Shop policy pages and their footer links
  for (const [path, title] of [["/terms", "Terms and conditions"], ["/shipping-policy", "Shipping and delivery"], ["/refund-policy", "Refunds and cancellations"], ["/contact", "Contact us"]]) {
    await go(path, 1500);
    check(title + " page opens", (await evaluate(`document.querySelector("h1")?.textContent.trim()`)) === title);
  }
  check("Footer links to all four policy pages", await evaluate(`["/terms", "/shipping-policy", "/refund-policy", "/contact"].every((h) => document.querySelector('footer a[href="' + h + '"]'))`));

  // Customer accounts: without Supabase keys the header hides the account
  // icon (no dead end), the sign-in page says so and the account page sends
  // visitors to sign in
  check("Header hides the account link while accounts are off", await evaluate(`!document.querySelector('header a[href="/account"]')`));

  // Newsletter sign-up in the footer (the test server keeps the list in memory)
  await fill("#newsletter-email", "panduga@example.com");
  await clickText("Subscribe");
  for (let i = 0; i < 20 && !/on the list/.test(await bodyText()); i++) await sleep(250);
  check("Footer newsletter sign-up is saved", (await bodyText()).includes("You're on the list"));
  await fill("#newsletter-email", "panduga@example.com");
  await clickText("Subscribe");
  for (let i = 0; i < 20 && !/already on the list/.test(await bodyText()); i++) await sleep(250);
  check("Signing up twice says so", (await bodyText()).includes("already on the list"));
  const nlList = await evaluate(`fetch("/api/newsletter", { headers: { "x-staff-key": ${JSON.stringify(STAFF_KEY)} } }).then(r => r.json())`);
  check("Staff can list newsletter sign-ups with the staff key", nlList?.subscribers?.some((s) => s.email === "panduga@example.com"), JSON.stringify(nlList).slice(0, 100));
  check("Newsletter list needs the staff key", (await evaluate(`fetch("/api/newsletter", { credentials: "omit" }).then(r => r.status)`)) === 401);
  // The welcome offer: due again for this visitor, and no second look afterwards
  const popUp = `document.querySelector("dialog.welcome-offer[open]")`;
  await evaluate(`localStorage.setItem("telanganam_welcome_v1", "0")`);
  await go("/checkout"); await sleep(9000);
  check("The welcome offer never covers checkout", !(await evaluate(`!!${popUp}`)));
  await go("/shop"); await evaluate("document.activeElement?.blur()");
  for (let i = 0; i < 80 && !(await evaluate(`!!${popUp}`)); i++) await sleep(250);
  check("The welcome offer opens on the shop", (await evaluate(`${popUp}?.innerText ?? ""`)).includes("Get 10% off"));
  await fill("#welcome-email", "not an email"); await evaluate(`${popUp}.querySelector("form").requestSubmit()`); await sleep(300);
  check("A wrong address is caught", (await evaluate(`${popUp}.innerText`)).includes("name@example.com"));
  await fill("#welcome-email", "welcome@example.com"); await evaluate(`${popUp}.querySelector("form").requestSubmit()`);
  for (let i = 0; i < 20 && !(await evaluate(`${popUp}.innerText`)).includes("WELCOME10"); i++) await sleep(250);
  check("Joining gives the code", (await evaluate(`${popUp}.innerText`)).includes("WELCOME10"));
  const joinedList = await evaluate(`fetch("/api/newsletter", { headers: { "x-staff-key": ${JSON.stringify(STAFF_KEY)} } }).then(r => r.json())`);
  check("The address is on the list staff see", joinedList?.subscribers?.some((s) => s.email === "welcome@example.com"));
  await evaluate(`${popUp}.querySelector('[aria-label="Close"]').click()`); await sleep(300);
  check("Once joined it stays away", !(await evaluate(`!!${popUp}`)) && (await evaluate(`localStorage.getItem("telanganam_welcome_v1")`)) === "joined");
  await go("/account");
  const accountUrl = await evaluate("location.pathname");
  check("Account page sends a visitor who is not signed in to sign in", accountUrl === "/account/login", accountUrl);
  check("Sign-in page explains accounts are not on until Supabase is set up", (await bodyText()).includes("Customer accounts are not switched on yet"));

  // The email list in Admin, and its download
  await go("/admin/emails");
  let emailPage = "";
  for (let i = 0; i < 40 && !emailPage.includes("welcome@example.com"); i++) { await sleep(250); emailPage = await bodyText(); }
  check("Admin lists everyone who joined the email list", emailPage.includes("welcome@example.com") && emailPage.includes("panduga@example.com"));
  await evaluate(`window.csvMade = null; URL.createObjectURL = (b) => { b.text().then((t) => { window.csvMade = t; }); return "#"; }`);
  await clickText("Download list"); await sleep(400);
  const csvMade = (await evaluate("window.csvMade")) ?? "";
  check("The email list downloads with every address", csvMade.includes('"Email","Joined"') && csvMade.includes('"welcome@example.com","20') && csvMade.includes('"panduga@example.com"'), csvMade.slice(0, 80));

  // 10. Reports and coupons pages render
  await go("/admin/reports");
  check("Reports show the sale and GST summary", (await bodyText()).includes("GST summary by HSN"));
  await go("/admin");
  check("Dashboard renders", (await bodyText()).includes("Latest orders"));

  const siteErrors = errors.filter((e) => e && !e.includes("message channel closed"));
  check("No script errors from the site in the browser console", siteErrors.length === 0, siteErrors.slice(0, 3).join(" | "));
} catch (e) {
  check("Test run", false, e.message);
} finally {
  try { ws?.close(); } catch {}
  edge.kill();
  server?.kill();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
}
