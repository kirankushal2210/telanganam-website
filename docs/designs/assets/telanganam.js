/* ==========================================================================
   Telanganam design prototypes: shared script (docs/designs, batch 1 of 2)
   ui-designer, 10 December 2026. Not site code.

   - Real catalogue data copied from src/data/catalog.ts (names, short lines,
     sizes, prices, photos). Nothing invented.
   - Components rendered the same way on every design: header replica
     (unchanged), footer, product card, bag line, bag drawer.
   - Behaviour demos: size chips, add to bag (fly + badge pop + polite
     status), wishlist heart, rails, reveal, hero pause/play, drawers with
     focus trap, rolling numbers, pinned bars.
   - Review toolbar: width (Full / 375 / 768 / 1366 / all three side by
     side, as real iframes so media queries are true), state switcher,
     reduced motion, annotations.
   ========================================================================== */
(function () {
  "use strict";
  var TG = (window.TG = {});
  var html = document.documentElement;
  var IMG = "../../public/images/";
  TG.img = function (f) { return IMG + encodeURIComponent(f); };

  /* ---------- formatting (src/lib/format.ts) ---------- */
  var inr = (TG.inr = function (n) { return "₹" + Number(n).toLocaleString("en-IN"); });
  TG.per100 = function (price, w) {
    var m = /^(\d+(?:\.\d+)?)\s*(g|kg)$/.exec(String(w).trim());
    if (typeof price !== "number" || !m) return null;
    var g = Number(m[1]) * (m[2] === "kg" ? 1000 : 1);
    if (!g || g === 100) return null;
    return "₹" + ((price / g) * 100).toLocaleString("en-IN", { maximumFractionDigits: 2 }) + " / 100 g";
  };
  var esc = (TG.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  });

  /* ---------- icons (brand/Icons.tsx shapes; Pause/Play PROPOSED in P10) ---------- */
  var S = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  var I = (TG.icon = {
    bag: S + '<path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    search: S + '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    close: S + '<path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
    menu: S + '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></svg>',
    plus: S + '<path d="M12 5v14"/><path d="M5 12h14"/></svg>',
    minus: S + '<path d="M5 12h14"/></svg>',
    check: S + '<path d="m5 12 5 5L20 7"/></svg>',
    message: S + '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z"/></svg>',
    alert: S + '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg>',
    info: S + '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.01"/></svg>',
    trash: S + '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    user: S + '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6"/></svg>',
    chevDown: S + '<path d="m6 9 6 6 6-6"/></svg>',
    chevLeft: S + '<path d="m15 6-6 6 6 6"/></svg>',
    chevRight: S + '<path d="m9 6 6 6-6 6"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19.5a1.8 1.8 0 1 0 0-.01M17.5 19.5a1.8 1.8 0 1 0 0-.01"/></svg>',
    returns: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11h14v9H5zM8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z"/></svg>',
    trackIcon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19.5a1.8 1.8 0 1 0 0-.01M17.5 19.5a1.8 1.8 0 1 0 0-.01"/></svg>',
    spinner: '<svg class="ui-spinner" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-opacity=".25" stroke-width="3"/><path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
  });
  TG.veg = '<svg class="veg-mark" viewBox="0 0 24 24" role="img" aria-label="Vegetarian"><rect x="1.5" y="1.5" width="21" height="21" fill="#fff" stroke="#1a7f37" stroke-width="2"/><circle cx="12" cy="12" r="6" fill="#1a7f37"/></svg>';

  /* ---------- catalogue (src/data/catalog.ts) ----------
     [slug, name, shortDesc, image, category, subType, featured, vegMarkShown,
      variants [weightOrMeasure, label, price]] */
  var RAW = [
    ["mutton-masala", "Mutton Masala", "Home-style mutton curry masala stone-ground with whole aromatics", "mutton-masala.jpg", "masalas", "spice-blend", 1, 0, [["100 g", "100 g pack", 145], ["250 g", "250 g pack", 330], ["500 g", "500 g pack", 610]]],
    ["chicken-masala", "Chicken Masala", "Roasted red chilli, coriander, and curry leaf blend for curry and fry", "chicken-masala.jpg", "masalas", "spice-blend", 1, 0, [["100 g", "100 g pack", 125], ["250 g", "250 g pack", 285], ["500 g", "500 g pack", 530]]],
    ["boti-masala", "Boti Masala", "Coarse roasted spice and dry coconut blend for boti curry", "boti-masala.jpg", "masalas", "spice-blend", 1, 0, [["100 g", "100 g pack", 155], ["250 g", "250 g pack", 350], ["500 g", "500 g pack", 650]]],
    ["talakaya-masala", "Talakaya Masala", "Mortar-ground fenugreek, garlic, and spice blend for talakaya kura", "talakaya-masala.jpg", "masalas", "spice-blend", 1, 0, [["100 g", "100 g pack", 165], ["250 g", "250 g pack", 370], ["500 g", "500 g pack", 680]]],
    ["sakinalu", "Sakinalu", "Hand-piped rice flour, sesame, and ajwain spirals", "sakinalu.jpg", "pindi-vantalu", "savoury", 1, 1, [["250 g", "250 g box", 195], ["500 g", "500 g tin", 370], ["1 kg", "1 kg box", 710]]],
    ["chekkalu", "Chekkalu", "Crisp rice-flour crackers with chana dal, chilli, and curry leaves", "chekkalu.jpg", "pindi-vantalu", "savoury", 1, 1, [["250 g", "250 g box", 185], ["500 g", "500 g box", 350], ["1 kg", "1 kg box", 670]]],
    ["murukulu", "Murukulu", "Crisp star-pressed rice and urad flour spirals fried fresh", "murukulu.jpg", "pindi-vantalu", "savoury", 0, 1, [["250 g", "250 g box", 175], ["500 g", "500 g box", 330], ["1 kg", "1 kg box", 630]]],
    ["ariselu", "Ariselu", "Soft-crisp rice flour and jaggery discs topped with white sesame", "ariselu.jpg", "pindi-vantalu", "sweet", 1, 1, [["250 g", "250 g (6 pcs)", 225], ["500 g", "500 g (12 pcs)", 430], ["1 kg", "1 kg box", 820]]],
    ["garijalu", "Garijalu", "Flaky half-moon pastries filled with coconut, jaggery, and cardamom", "garijalu.jpg", "pindi-vantalu", "sweet", 0, 1, [["250 g", "250 g (6 pcs)", 235], ["500 g", "500 g (12 pcs)", 450], ["1 kg", "1 kg box", 860]]],
    ["bellam-gavvalu", "Bellam Gavvalu", "Ridged shell-shaped wheat bites coated in dark palm jaggery", "bellam-gavvalu.jpg", "pindi-vantalu", "sweet", 0, 1, [["250 g", "250 g box", 205], ["500 g", "500 g box", 390], ["1 kg", "1 kg box", 750]]],
    ["nuvvula-undalu", "Nuvvula Undalu", "Roasted sesame and unrefined jaggery laddus rolled by hand", "nuvvula-undalu.jpg", "pindi-vantalu", "sweet", 0, 1, [["250 g", "250 g (8 laddus)", 215], ["500 g", "500 g (16 laddus)", 410], ["1 kg", "1 kg box", 790]]],
    ["sunnundalu", "Sunnundalu", "Slow-roasted urad dal laddus blended with jaggery and desi ghee", "sunnundalu.jpg", "pindi-vantalu", "sweet", 1, 1, [["250 g", "250 g (8 laddus)", 265], ["500 g", "500 g (16 laddus)", 510], ["1 kg", "1 kg box", 970]]],
    ["ikat-silk-saree", "Pochampally Ikat Silk Saree", "Handwoven mulberry silk double-ikat saree with gold zari border", "ikat-silk-saree.jpg", "handlooms", "silk", 1, 0, [["6.2 m", "6.2 m saree w/ blouse", 12500], ["6.2 m + box", "6.2 m in cedar box", 12950]]],
    ["ikat-cotton-saree", "Pochampally Ikat Cotton Saree", "Breathable handloom cotton ikat in turmeric and leaf green", "ikat-cotton-saree.jpg", "handlooms", "cotton", 1, 0, [["5.5 m", "5.5 m saree", 3200], ["6.2 m", "6.2 m w/ blouse piece", 3550]]],
    ["gadwal-saree", "Gadwal Saree", "Handwoven Gadwal saree with a contrast silk border and pallu", "gadwal-saree-photo.jpg", "handlooms", "silk", 0, 0, [["6.2 m sico", "Silk-cotton (sico) saree", 7900], ["6.2 m silk", "Pure silk saree", 17500]]],
    ["ikat-dupatta", "Ikat Dupatta", "Double-ikat dupatta in indigo, kumkum, and ivory with tassels", "ikat-dupatta.jpg", "handlooms", "cotton", 1, 0, [["2.5 m cotton", "2.5 m handloom cotton", 1350], ["2.5 m silk-cotton", "2.5 m silk-cotton", 1750]]],
    ["ikat-fabric", "Ikat Fabric", "Handloom Pochampally ikat yardage sold by the metre", "ikat-fabric.jpg", "handlooms", "fabric", 0, 0, [["1 m", "1 metre cut", 540], ["2.5 m", "2.5 metre kurta cut", 1300], ["5 m", "5 metre tailoring cut", 2500]]],
    ["telangana-masala-combo", "All-4 Dawath Masala Box", "Mutton, Chicken, Boti, and Talakaya masalas packed together", "mutton-masala.jpg", "combos", "gift-box", 1, 0, [["400 g total", "4 × 100 g box", 520], ["1 kg total", "4 × 250 g pantry box", 1180]]],
    ["panduga-pindi-box", "Sankranti & Wedding Pindi Box", "Sakinalu, Chekkalu, Ariselu, Bellam Gavvalu, and Sunnundalu assortment", "sakinalu.jpg", "combos", "gift-box", 0, 1, [["1.25 kg", "1.25 kg box (5 × 250 g)", 990], ["2.5 kg", "2.5 kg box (5 × 500 g)", 1890]]],
    ["telanganam-utsav-hamper", "The Telanganam Utsav Trunk", "Pochampally Ikat Dupatta with the 4-Masala Box and Pindi Vantalu", "ikat-dupatta.jpg", "combos", "gift-box", 0, 1, [["1 trunk", "Complete gift trunk", 2950]]]
  ];
  var P = (TG.P = {});
  TG.ORDER = [];
  RAW.forEach(function (r) {
    P[r[0]] = { slug: r[0], name: r[1], desc: r[2], image: r[3], cat: r[4], sub: r[5], featured: !!r[6], veg: !!r[7],
      ratio: r[4] === "handlooms" ? "4-5" : "1-1",
      variants: r[8].map(function (v) { return { w: v[0], label: v[1], price: v[2] }; }) };
    TG.ORDER.push(r[0]);
  });
  TG.byCat = function (cats, limit) {
    var list = TG.ORDER.filter(function (s) { return cats.indexOf(P[s].cat) > -1; });
    list.sort(function (a, b) { return Number(P[b].featured) - Number(P[a].featured); });
    return limit ? list.slice(0, limit) : list;
  };
  TG.CONFIG = { freeHyd: 999, freeIndia: 1999, shipHyd: 79, shipIndia: 149, maxQty: 25, paymentWindowHours: 24 };

  /* ---------- live region (one polite status per page) ---------- */
  TG.announce = function (text) {
    var r = document.getElementById("tg-status");
    if (!r) { r = document.createElement("p"); r.id = "tg-status"; r.className = "sr-only"; r.setAttribute("role", "status"); r.setAttribute("aria-live", "polite"); document.body.appendChild(r); }
    r.textContent = "";
    setTimeout(function () { r.textContent = text; }, 30);
  };

  /* ---------- header replica: UNCHANGED (SiteHeader.tsx) ---------- */
  var SECTIONS = [["events", "/events", "Events", "Events"], ["food", "/food", "Telanganam Kitchen", "Kitchen"], ["handlooms", "/handlooms", "Handlooms", "Handlooms"], ["gifts", "/gifts", "Gifts", "Gifts"]];
  TG.header = function (o) {
    o = o || {};
    var tabs = SECTIONS.map(function (s) {
      var cur = o.active === s[0] ? ' aria-current="page"' : "";
      var label = s[2] === s[3] ? esc(s[2]) : '<span class="short">' + s[3] + '</span><span class="full">' + s[2] + "</span>";
      return '<li><a class="ss-tab" href="#"' + cur + ">" + label + "</a></li>";
    }).join("");
    var nav = ["Events", "Telanganam Kitchen", "Handlooms", "Gifts"].map(function (l) {
      return '<li><a href="#">' + l + " " + I.chevDown + "</a></li>";
    }).join("") + '<li><a href="#">Our Story</a></li>';
    var bag = o.bag || 0, wish = o.wish || 0;
    return (
      '<p class="dz-annot"><b>Header: unchanged</b> (plain replica of SiteHeader.tsx; nav illustrations left out). New only in the top strip, spec §0.1: it is a named region <code>section aria-label="Shop sections and delivery"</code>, and between 640 and 1023px the delivery note wraps under the tabs instead of overlapping Gifts (#11, #23).</p>' +
      '<a class="skip-link" href="#main">Skip to content</a>' +
      '<section class="section-switch" aria-label="Shop sections and delivery"><div class="container-page ss-row">' +
      '<nav aria-label="Sections"><ul class="ss-tabs">' + tabs + "</ul></nav>" +
      '<p class="ss-note">Free delivery over ₹999 in Hyderabad city and over ₹1,999 across India</p></div></section>' +
      '<header class="site-header" id="tg-header"><div class="container-page hdr-row">' +
      '<div style="display:flex;align-items:center"><button class="ui-btn ui-btn--icon hdr-menu" type="button" aria-label="Open menu" style="margin-left:-8px;color:#f3e9dc">' + I.menu.replace("<svg ", '<svg style="width:24px;height:24px" ') + "</button>" +
      '<a class="hdr-logo hdr-logo--desk" href="#" aria-label="Telanganam home"><img src="' + TG.img("telanganam-logo.png") + '" alt="" width="155" height="64"></a></div>' +
      '<a class="hdr-logo hdr-logo--phone" href="#" aria-label="Telanganam home"><img src="' + TG.img("telanganam-logo.png") + '" alt="" width="106" height="44"></a>' +
      '<div class="hdr-icons"><div class="hdr-search"><label class="sr-only" for="hdr-q">Search products</label><input id="hdr-q" type="search" placeholder="Search for Pochampally Ikat Silk Saree">' + I.search + "</div>" +
      '<button class="ui-btn ui-btn--icon hdr-search-btn" type="button" aria-label="Search products">' + I.search + "</button>" +
      '<a class="ui-btn ui-btn--icon hdr-track" href="#">' + I.trackIcon + "Track order</a>" +
      '<a class="ui-btn ui-btn--icon hdr-heart" href="#" data-wish-target aria-label="Wishlist, ' + wish + (wish === 1 ? " item" : " items") + '">' + I.heart + (wish ? '<span class="hdr-badge" data-wish-badge aria-hidden="true">' + wish + "</span>" : "") + "</a>" +
      '<button class="ui-btn ui-btn--icon" type="button" data-bag-target data-act="open-bag" aria-label="Open shopping bag, ' + bag + (bag === 1 ? " item" : " items") + '">' + I.bag + (bag ? '<span class="hdr-badge" data-bag-badge aria-hidden="true">' + bag + "</span>" : "") + "</button>" +
      "</div></div>" +
      '<nav class="hdr-nav" aria-label="Main"><ul>' + nav + "</ul></nav></header>"
    );
  };
  TG.setBadge = function (kind, n, pop) {
    var btn = document.querySelector(kind === "bag" ? "[data-bag-target]" : "[data-wish-target]");
    if (!btn) return;
    var b = btn.querySelector(kind === "bag" ? "[data-bag-badge]" : "[data-wish-badge]");
    if (n > 0 && !b) { b = document.createElement("span"); b.className = "hdr-badge"; b.setAttribute("aria-hidden", "true"); b.setAttribute(kind === "bag" ? "data-bag-badge" : "data-wish-badge", ""); btn.appendChild(b); }
    if (b) { if (n > 0) { b.textContent = n; if (pop) { b.classList.remove("juice-pop"); void b.offsetWidth; b.classList.add("juice-pop"); } } else b.remove(); }
    btn.setAttribute("aria-label", (kind === "bag" ? "Open shopping bag, " : "Wishlist, ") + n + (n === 1 ? " item" : " items"));
  };
  TG.count = { bag: 0, wish: 0 };

  /* ---------- footer (SiteFooter.tsx + spec §13) ---------- */
  TG.footer = function () {
    var col = function (title, links) {
      return '<nav class="ft-col" aria-label="Footer: ' + title + '"><h2>' + title + "</h2><ul>" + links.map(function (l) { return '<li><a class="ft-link" href="#">' + l + "</a></li>"; }).join("") + "</ul></nav>";
    };
    return (
      '<footer class="site-footer"><p class="dz-annot"><b>Footer</b>, spec §13: Help says "Questions and answers" (FT-1) and "Your bag" (FT-2); the duplicate privacy link leaves Help (FT-8); Our family adds Telangana Dhaba → /events/artists (FT-9, decision 12); newsletter field is the dark field of P13; photo note FT-6.</p>' +
      '<div class="container-page ft-grid"><div class="ft-brand"><img src="' + TG.img("telanganam-logo.png") + '" alt="Telanganam" width="155" height="64">' +
      "<p>Everything Telangana, in one place. The original taste and weave of Telangana, from SR Nagar &amp; Kompally, Hyderabad, Telangana.</p>" +
      '<ul style="margin-top:20px"><li><button class="ft-link" type="button">' + I.message + "WhatsApp us</button></li></ul></div>" +
      col("Events", ["All events", "Catering", "Festivals", "Book an artist", "Send an enquiry"]) +
      col("Shop", ["Telanganam Kitchen", "Masalas", "Pindi Vantalu", "Handlooms", "Gifts", "All products"]) +
      col("Help", ["Contact us", "Track your order", "Questions and answers", "Your bag", "Wishlist"]) +
      col("Our family", ["Our story", "Pakka Telangana", "Telangana Dhaba"]) +
      "</div>" +
      '<div class="ft-band"><div class="container-page"><form class="ft-news" novalidate aria-labelledby="newsletter-heading" data-act-form="newsletter">' +
      '<h2 id="newsletter-heading">Festival post</h2><p>Festival boxes, fresh batches and the odd offer. A few emails a year, no more.</p>' +
      '<div class="row"><label class="sr-only" for="newsletter-email">Email address</label><div style="display:grid;gap:6px;flex:1;min-width:0">' +
      '<input id="newsletter-email" class="ui-field ui-field--inverse" type="email" inputmode="email" autocomplete="email" placeholder="you@example.com"><span id="nl-err"></span></div>' +
      '<button class="ui-btn ui-btn--inverse ui-btn--md" type="submit"><span class="ui-btn__stack"><span data-on="true">Sign up</span><span data-on="false">' + I.spinner + "Signing up…</span></span></button></div>" +
      '<p id="nl-msg" role="status" style="margin-top:8px;font-size:15px"></p></form></div></div>' +
      '<div class="ft-band"><div class="container-page ft-legal"><p>© 2026 Telanganam, a Pakka Telangana family company</p>' +
      '<nav aria-label="Policies"><a href="#">Terms</a><a href="#">Shipping</a><a href="#">Refunds &amp; cancellations</a><a href="#">Privacy</a><a href="#">Cookie settings</a></nav>' +
      '<div class="ft-currency-wrap"><label class="ft-currency"><span>Show prices in</span><select aria-label="Show prices in"><option>₹ Indian rupee</option><option>USD</option><option>GBP</option><option>AED</option></select></label></div>' +
      "<p>Product and event photos are illustrative until our studio photos are ready.</p></div></div></footer>"
    );
  };

  /* ---------- product card (ProductTile, spec §3) ----------
     o.state: default | checking | soldout | low | inbag | added | limit | unpriced | broken
     o.v variant index, o.qty, o.n (example stock number), o.saved, o.h heading tag */
  TG.card = function (slug, o) {
    o = o || {};
    var p = P[slug], vi = o.v || 0, v = p.variants[vi], st = o.state || "default";
    var h = o.h || "h3", qty = o.qty || (st === "inbag" || st === "added" || st === "limit" ? 1 : 0);
    var unpriced = st === "unpriced";
    var price = unpriced ? null : v.price;
    var per = TG.per100(price, v.w);
    var badge = st === "soldout" ? '<span class="stock-badge stock-badge--sold">Sold out</span>' : st === "low" ? '<span class="stock-badge stock-badge--low">Only ' + (o.n || 2) + " left</span>" : "";
    var sizes = "";
    if (p.variants.length === 1) sizes = '<p class="pc-size-text">' + esc(v.w) + "</p>";
    else if (p.variants.length > 3 || p.variants.some(function (x) { return x.w.length > 14; })) {
      // spec §3 fix 3 / review D7: a label that won't fit on 2 lines at 15px gets the 48px select
      var sid = "sz-" + slug + "-" + (TG.uid = (TG.uid || 0) + 1);
      sizes = '<div class="pc-size-select"><label class="sr-only" for="' + sid + '">' + esc(p.name) + ' size</label><select class="ui-field" id="' + sid + '" data-act-select>' + p.variants.map(function (x, i) {
        return '<option value="' + i + '"' + (i === vi ? " selected" : "") + ">" + esc(x.w) + "</option>";
      }).join("") + "</select></div>";
    }
    else {
      var long = p.variants.some(function (x) { return x.w.length > 6; });
      sizes = '<div class="pc-sizes" role="radiogroup" aria-label="' + esc(p.name) + ' size">' + p.variants.map(function (x, i) {
        return '<button type="button" class="ui-btn ui-btn--chip ui-btn--sm' + (long ? " is-long" : "") + '" role="radio" aria-checked="' + (i === vi) + '" data-act="size" data-i="' + i + '">' + esc(x.w) + "</button>";
      }).join("") + "</div>";
    }
    var action;
    if (qty > 0 && st !== "soldout") {
      var atLimit = st === "limit";
      action = '<div class="stepper-ink"><button type="button" class="ui-btn ui-btn--icon" data-act="dec" aria-label="Remove one ' + esc(p.name) + ", " + esc(v.w) + '">' + I.minus + "</button>" +
        '<span>' + (st === "added" ? I.check.replace("<svg ", '<svg style="width:16px;height:16px" ') + " Added" : '<span class="juice-pop">' + qty + "</span> in bag") + "</span>" +
        '<button type="button" class="ui-btn ui-btn--icon" data-act="inc" aria-label="Add one more ' + esc(p.name) + ", " + esc(v.w) + '"' + (atLimit ? ' aria-disabled="true"' : "") + ">" + I.plus + "</button></div>" +
        (atLimit ? '<p class="pc-notice" role="status">All available stock is already in your bag.</p>' : "");
    } else if (unpriced) {
      action = '<button type="button" class="ui-btn ui-btn--whatsapp ui-btn--sm ui-btn--full" aria-label="Ask the price of ' + esc(p.name) + ' on WhatsApp">' + I.message + "Ask price</button>";
    } else if (st === "checking" || st === "soldout") {
      action = '<button type="button" class="ui-btn ui-btn--secondary ui-btn--sm ui-btn--full" aria-disabled="true">' + (st === "checking" ? "Checking stock…" : "Sold out") + "</button>";
    } else {
      action = '<button type="button" class="ui-btn ui-btn--secondary ui-btn--sm ui-btn--full" data-act="add" aria-label="Add to bag: ' + esc(p.name) + ", " + esc(v.w) + '">Add to bag</button>';
    }
    var media = '<div class="card-media ratio-' + p.ratio + (st === "broken" ? " is-broken" : "") + (o.skeleton ? " ui-skeleton" : "") + '">' +
      (o.skeleton ? "" : '<img src="' + TG.img(p.image) + '" alt="" loading="lazy">') + badge + "</div>";
    return (
      '<article class="product-card' + (o.hover ? " is-hover" : "") + '" data-slug="' + slug + '" data-v="' + vi + '" data-qty="' + qty + '" data-state="' + st + '">' +
      '<a class="pc-link" href="#">' + media + '<div class="pc-text"><' + h + ' class="pc-name">' + (p.veg ? TG.veg : "") + "<span>" + esc(p.name) + "</span></" + h + ">" +
      '<p class="pc-line">' + esc(p.desc) + "</p></div></a>" +
      '<button type="button" class="heart-btn" data-act="heart" aria-label="Save ' + esc(p.name) + ' to wishlist" aria-pressed="' + (o.saved ? "true" : "false") + '">' + I.heart + "</button>" +
      '<p class="pc-price" aria-live="polite"><b>' + (price === null ? "Price on WhatsApp" : inr(price)) + "</b>" + (per ? "<small>(" + per + ")</small>" : "") + "</p>" +
      '<div class="pc-actions">' + sizes + action + "</div></article>"
    );
  };
  TG.skeletonCard = function (ratio) {
    return '<div class="product-card" aria-hidden="true"><div class="card-media ui-skeleton ratio-' + (ratio || "1-1") + '"></div><div class="pc-text"><div class="sk-bar" style="width:70%;height:16px"></div><div class="sk-bar" style="width:90%;height:12px;margin-top:10px"></div><div class="sk-bar" style="width:40%;height:16px;margin-top:14px"></div></div><div class="pc-actions"><div class="ui-skeleton" style="height:44px;border-radius:4px"></div></div></div>';
  };
  TG.rail = function (slugs, label, o) {
    o = o || {};
    return '<div class="rail-wrap"><button type="button" class="ui-btn ui-btn--icon rail-arrow rail-arrow--prev" data-act="rail-prev" aria-label="Previous ' + esc(label) + '" style="background:var(--surface);box-shadow:var(--shadow-float);border-radius:999px" hidden>' + I.chevLeft + "</button>" +
      '<ul class="rail" aria-label="' + esc(label) + '">' + slugs.map(function (s, i) { return "<li>" + TG.card(s, (o.states && o.states[i]) || {}) + "</li>"; }).join("") + "</ul>" +
      '<button type="button" class="ui-btn ui-btn--icon rail-arrow rail-arrow--next" data-act="rail-next" aria-label="Next ' + esc(label) + '" style="background:var(--surface);box-shadow:var(--shadow-float);border-radius:999px">' + I.chevRight + "</button></div>";
  };
  TG.grid = function (slugs, o) {
    o = o || {};
    return '<ul class="grid-products' + (o.three ? " grid-products--3" : "") + '">' + slugs.map(function (s, i) { return "<li>" + TG.card(s, (o.states && o.states[i]) || {}) + "</li>"; }).join("") + "</ul>";
  };

  /* ---------- rolling numbers (RollingNumber) ---------- */
  TG.roll = function (el, text) {
    var prev = el.dataset.prev;
    var first = prev == null;
    var old = first ? text : (prev.length < text.length ? new Array(text.length - prev.length + 1).join(" ") + prev : prev.slice(prev.length - text.length));
    var out = "";
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      out += /\d/.test(c) ? '<span class="roll-digit" data-d="' + c + '"><span style="--d:' + (/\d/.test(old[i]) ? old[i] : c) + '"></span></span>' : '<span class="roll-char" data-c="' + esc(c) + '"></span>';
    }
    el.innerHTML = '<span class="roll" aria-hidden="true">' + out + '</span><span class="sr-only">' + esc(text) + "</span>";
    el.dataset.prev = text;
    if (first) return;
    var r = el.querySelector(".roll");
    r.classList.add("roll-ready");
    void r.offsetWidth;
    r.querySelectorAll(".roll-digit").forEach(function (d) { d.firstChild.style.setProperty("--d", d.dataset.d); });
  };

  /* ---------- fly to bag / wishlist (lib/fly-to-bag.ts) ---------- */
  TG.fly = function (fromEl, kind, done) {
    var target = document.querySelector(kind === "bag" ? "[data-bag-target]" : "[data-wish-target]");
    if (!fromEl || !target || html.classList.contains("rm") || !fromEl.animate) { if (done) done(); return; }
    var a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    if (b.width === 0) { if (done) done(); return; }
    var size = 64, g = document.createElement("div");
    g.className = "fly-ghost";
    var img = fromEl.querySelector("img");
    g.innerHTML = img ? '<img src="' + img.getAttribute("src") + '" alt="">' : "";
    g.style.cssText = "left:" + (a.left + a.width / 2 - size / 2) + "px;top:" + (a.top + a.height / 2 - size / 2) + "px;width:" + size + "px;height:" + size + "px";
    document.body.appendChild(g);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    html.setAttribute("data-flight", "1");
    g.animate([{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: "translate(" + dx + "px," + dy + "px) scale(0.25)", opacity: 0.6 }], { duration: 560, easing: "cubic-bezier(0.65, 0, 0.35, 1)" }).onfinish = function () {
      g.remove(); html.removeAttribute("data-flight"); if (done) done();
    };
  };

  /* ---------- card behaviour ---------- */
  function rerender(card, patch) {
    var o = { v: +card.dataset.v, qty: +card.dataset.qty, state: card.dataset.state, saved: card.querySelector(".heart-btn").getAttribute("aria-pressed") === "true" };
    for (var k in patch) o[k] = patch[k];
    if (o.state === "inbag" && o.qty === 0) o.state = "default";
    var wrap = document.createElement("div");
    wrap.innerHTML = TG.card(card.dataset.slug, o);
    var fresh = wrap.firstChild;
    card.replaceWith(fresh);
    return fresh;
  }
  document.addEventListener("change", function (e) {
    var sel = e.target.closest("[data-act-select]"), card = sel && sel.closest(".product-card");
    if (!card) return;
    var f = rerender(card, { v: +sel.value, qty: 0, state: card.dataset.state === "inbag" || card.dataset.state === "added" ? "default" : card.dataset.state });
    var ns = f.querySelector("[data-act-select]"); if (ns) ns.focus();
  });
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act]");
    if (!t) return;
    if (t.getAttribute("aria-disabled") === "true") { e.preventDefault(); return; }
    var act = t.dataset.act, card = t.closest(".product-card");
    if (act === "size" && card) {
      var f = rerender(card, { v: +t.dataset.i, qty: 0, state: card.dataset.state === "inbag" || card.dataset.state === "added" ? "default" : card.dataset.state });
      var btn = f.querySelector('[data-act="size"][data-i="' + t.dataset.i + '"]'); if (btn) btn.focus();
    } else if (act === "add" && card) {
      var p = P[card.dataset.slug], v = p.variants[+card.dataset.v];
      TG.fly(card.querySelector(".card-media"), "bag", function () { TG.count.bag++; TG.setBadge("bag", TG.count.bag, true); });
      var c2 = rerender(card, { state: "added", qty: 1 });
      c2.querySelector('[data-act="inc"]').focus();
      TG.announce("Added " + p.name + ", " + v.w + ", to your bag.");
      setTimeout(function () { if (c2.isConnected && c2.dataset.state === "added") { var keep = document.activeElement && c2.contains(document.activeElement) ? document.activeElement.dataset.act : null; var c3 = rerender(c2, { state: "inbag" }); if (keep) { var k = c3.querySelector('[data-act="' + keep + '"]'); if (k) k.focus(); } } }, 1500);
    } else if ((act === "inc" || act === "dec") && card) {
      var q = +card.dataset.qty + (act === "inc" ? 1 : -1);
      TG.count.bag = Math.max(0, TG.count.bag + (act === "inc" ? 1 : -1)); TG.setBadge("bag", TG.count.bag, act === "inc");
      var c4 = rerender(card, { qty: q, state: q > 0 ? "inbag" : "default" });
      var again = c4.querySelector('[data-act="' + act + '"]') || c4.querySelector('[data-act="add"]'); if (again) again.focus();
    } else if (act === "heart") {
      var on = t.getAttribute("aria-pressed") !== "true";
      t.setAttribute("aria-pressed", String(on));
      var name = (t.getAttribute("aria-label") || "").replace(/^Save /, "").replace(/ to wishlist$/, "");
      t.classList.remove("juice-pop"); void t.offsetWidth; t.classList.add("juice-pop");
      if (on) TG.fly(t.closest(".product-card") ? t.closest(".product-card").querySelector(".card-media") : t, "wish", function () { TG.count.wish++; TG.setBadge("wish", TG.count.wish, true); });
      else { TG.count.wish = Math.max(0, TG.count.wish - 1); TG.setBadge("wish", TG.count.wish, false); }
      TG.announce(on ? "Saved " + name + " to your wishlist." : "Removed " + name + " from your wishlist.");
    } else if (act === "rail-prev" || act === "rail-next") {
      var rail = t.parentElement.querySelector(".rail");
      var item = rail.querySelector("li");
      rail.scrollBy({ left: (act === "rail-next" ? 1 : -1) * (item ? item.getBoundingClientRect().width + 24 : 300), behavior: html.classList.contains("rm") ? "auto" : "smooth" });
    }
  });
  // Cards are links in the designs: don't navigate
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  });
  TG.initRails = function () {
    document.querySelectorAll(".rail-wrap").forEach(function (w) {
      var rail = w.querySelector(".rail"), prev = w.querySelector(".rail-arrow--prev"), next = w.querySelector(".rail-arrow--next");
      var upd = function () {
        var m = rail.querySelector(".card-media");
        if (m) w.style.setProperty("--rail-media-h", m.offsetHeight + "px");
        prev.hidden = rail.scrollLeft < 8;
        next.hidden = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 8;
      };
      rail.addEventListener("scroll", upd, { passive: true });
      window.addEventListener("resize", upd);
      upd(); setTimeout(upd, 400);
    });
  };

  /* ---------- section reveal (P9): once, below the fold only ---------- */
  TG.initReveal = function () {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) return;
    els.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("is-in"); });
    html.classList.add("js-reveal");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -10% 0px" });
    els.forEach(function (el) { if (!el.classList.contains("is-in")) io.observe(el); });
  };

  /* ---------- hero banner (HeroBanners unchanged) + pause/play (P10) ---------- */
  TG.BANNERS = {
    original: { src: "Hero banner.png", alt: "The original taste, celebrations and weaves of Telangana. Stone-ground masalas, handmade pindi vantalu, Pochampally ikat, gifts, catering, festivals and folk celebrations. A gift box, laddus, chakralu, chilli powder in a brass bowl, and folded ikat silk sarees.", cta: ["Shop all", 50, 51.5, "center", 13, 76, "center"] },
    pindi: { src: "Telangana Sweets and Savouries Tradition.png", alt: "Authentic Telangana sweets and savouries. Festive sweets and traditional savouries rooted in Telangana’s kitchens and celebrations. A chakli and a block of sweet on a brass plate, beside a clay pot and a stone grinder.", cta: ["Shop sweets", 7.1, 81, "left", 7.1, 85, "left"] },
    masalas: { src: "Telangana Masalas_ Heritage Kitchen Flavours (1).png", alt: "Authentic Telangana masalas. Stone-ground flavours, inspired by the traditional kitchens of Telangana. Boti Masala and Chicken Masala packs with brass bowls of ground spice, beside a grinding stone.", cta: ["Shop masalas", 23.1, 80, "center", 23.1, 85, "center"] },
    folk: { src: "Telangana’s Folk Heritage Celebration.png", alt: "A celebration of Telangana’s folk heritage. Live performances, traditional crafts and age-old festivities from the heart of Telangana. A singer and a drummer in traditional dress, seated on a mat, beside a bathukamma and a drum.", cta: ["Plan an event", 62.8, 62.5, "center", 62.8, 66, "center"] },
    handlooms: { src: "Telangana Handloom Sarees Heritage.png", alt: "Authentic Telangana handloom sarees. Handwoven traditions, unique motifs and the timeless craftsmanship of Telangana. A wooden loom beside a stack of folded silk sarees.", cta: ["Shop sarees", 57.6, 69, "center", 57.6, 71.5, "center"] }
  };
  TG.heroHTML = function (keys, o) {
    o = o || {};
    var n = keys.length;
    var slides = keys.map(function (k, i) {
      var b = TG.BANNERS[k], c = b.cta;
      var style = "--cta-x:" + c[1] + "%;--cta-y:" + c[2] + "%;--cta-shift:" + (c[3] === "center" ? "-50%" : "0%") + ";--cta-x-phone:" + c[4] + "%;--cta-y-phone:" + c[5] + "%;--cta-shift-phone:" + (c[6] === "center" ? "-50%" : "0%");
      return '<div class="hero-slide' + (i === 0 ? " is-current" : "") + '" role="group" aria-roledescription="slide" aria-label="' + (i + 1) + " of " + n + '"' + (i ? ' aria-hidden="true"' : "") + ">" +
        '<a href="#"' + (i ? ' tabindex="-1"' : "") + ">" + (o.loading ? "" : '<img src="' + TG.img(b.src) + '" alt="' + esc(b.alt) + '"' + (i ? ' loading="lazy"' : "") + ">") +
        (o.loading ? "" : '<span class="banner-cta" aria-hidden="true" style="' + style + '">' + c[0] + "</span>") + "</a></div>";
    }).join("");
    var pause = n > 1 ? '<button type="button" class="hero-pause" data-hero-pause aria-label="Pause the banner slideshow">' + I.pause + '<span class="tip" aria-hidden="true">Pause the banner slideshow</span></button>' : "";
    return '<section class="hero" aria-roledescription="carousel" aria-label="Highlights" data-hero><div class="hero-box">' + slides + pause + "</div></section>";
  };
  TG.initHero = function (root, o) {
    o = o || {};
    if (!root) return;
    var slides = root.querySelectorAll(".hero-slide"), btn = root.querySelector("[data-hero-pause]");
    var n = slides.length, i = 0, byPerson = !!o.paused, hover = false, focus = false, timer = null;
    var go = function (k) {
      i = (k + n) % n;
      slides.forEach(function (s, j) {
        var on = j === i; s.classList.toggle("is-current", on);
        if (on) s.removeAttribute("aria-hidden"); else s.setAttribute("aria-hidden", "true");
        s.querySelector("a").tabIndex = on ? 0 : -1;
      });
    };
    var paused = function () { return byPerson || hover || focus; };
    var tick = function () { clearInterval(timer); if (n > 1 && !paused()) timer = setInterval(function () { go(i + 1); }, 5000); };
    var label = function () {
      if (!btn) return;
      var t = byPerson ? "Play the banner slideshow" : "Pause the banner slideshow";
      btn.setAttribute("aria-label", t); btn.querySelector(".tip").textContent = t;
      btn.innerHTML = (byPerson ? I.play : I.pause) + '<span class="tip" aria-hidden="true">' + t + "</span>";
    };
    if (btn) btn.addEventListener("click", function () { byPerson = !byPerson; label(); tick(); });
    root.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hover = true; tick(); } });
    root.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { hover = false; tick(); } });
    root.addEventListener("focusin", function () { focus = true; tick(); });
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) { focus = false; tick(); } });
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(i + (e.key === "ArrowRight" ? 1 : -1)); var a = slides[i].querySelector("a"); if (root.contains(document.activeElement) && document.activeElement !== btn) a.focus(); }
      if (e.key === "Escape" && btn) { btn.classList.add("tip-off"); }
    });
    if (btn) btn.addEventListener("blur", function () { btn.classList.remove("tip-off"); });
    var sx = null;
    root.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") sx = e.clientX; });
    root.addEventListener("pointerup", function (e) { if (sx !== null && Math.abs(e.clientX - sx) >= 40) go(i + (e.clientX < sx ? 1 : -1)); sx = null; });
    label(); tick();
    return { go: go };
  };

  /* ---------- overlays: drawer / sheet with focus trap, Esc, return focus ---------- */
  var opener = null, openId = null;
  var openElNow = function () { return openId ? document.getElementById(openId) : null; };
  var focusables = function (el) { return Array.prototype.filter.call(el.querySelectorAll('a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])'), function (x) { return !x.hidden && x.offsetParent !== null && x.tabIndex !== -1; }); };
  TG.openOverlay = function (el, from, focusSel) {
    if (!el) return;
    opener = from || document.activeElement; openId = el.id;
    el.classList.add("is-open"); el.removeAttribute("aria-hidden");
    document.body.style.overflow = "hidden";
    setTimeout(function () { var f = (focusSel && el.querySelector(focusSel)) || focusables(el.querySelector(".drawer, .sheet") || el)[0]; if (f) f.focus(); }, 30);
  };
  TG.closeOverlay = function () {
    var el = openElNow(); openId = null;
    if (!el) return;
    el.classList.remove("is-open"); el.classList.add("is-closing");
    document.body.style.overflow = "";
    setTimeout(function () { el.classList.remove("is-closing"); }, 260);
    if (opener && opener.focus) opener.focus();
  };
  document.addEventListener("keydown", function (e) {
    var openEl = openElNow();
    if (!openEl || !openEl.classList.contains("is-open")) return;
    if (e.key === "Escape") { e.preventDefault(); TG.closeOverlay(); }
    else if (e.key === "Tab") {
      var list = focusables(openEl.querySelector(".drawer, .sheet") || openEl);
      if (!list.length) return;
      if (e.shiftKey && document.activeElement === list[0]) { e.preventDefault(); list[list.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === list[list.length - 1]) { e.preventDefault(); list[0].focus(); }
    }
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-close-overlay]")) TG.closeOverlay();
  });

  /* ---------- bag lines and drawer (CartDrawer, BagLineNotice, spec §7-8) ---------- */
  TG.lineTotal = function (l) { var v = P[l.slug].variants[l.v]; return (l.price != null ? l.price : v.price) * l.qty; };
  TG.counted = function (l) { return l.notice !== "sold" && l.notice !== "unavail" && !l.unpriced; };
  TG.subtotal = function (lines) { return lines.reduce(function (s, l) { return s + (TG.counted(l) ? TG.lineTotal(l) : 0); }, 0); };
  TG.meter = function (sub) {
    var C = TG.CONFIG, target = sub < C.freeHyd ? C.freeHyd : C.freeIndia, pct = Math.min(1, sub / target);
    var msg = sub < C.freeHyd ? "Add <strong class=\"tabular-nums\" data-roll=\"" + inr(C.freeHyd - sub) + "\">" + inr(C.freeHyd - sub) + "</strong> more for free delivery in Hyderabad city"
      : sub < C.freeIndia ? "Free delivery in Hyderabad city. Add <strong class=\"tabular-nums\" data-roll=\"" + inr(C.freeIndia - sub) + "\">" + inr(C.freeIndia - sub) + "</strong> more for free delivery across India"
      : "Free delivery across India";
    return '<p class="meter-text" aria-live="polite">' + msg + '</p><div class="ship-meter" role="progressbar" aria-label="Progress to free delivery" aria-valuemin="0" aria-valuemax="' + target + '" aria-valuenow="' + Math.min(sub, target) + '"><span style="transform:scaleX(' + pct + ')"></span></div>';
  };
  TG.bagLine = function (l, i, page) {
    var p = P[l.slug], v = p.variants[l.v];
    var of = page === "cart" ? "of" : "for";
    var notice = "";
    if (l.notice === "sold" || l.notice === "unavail") notice = '<p class="bl-notice" style="color:var(--semantic-error)" role="status">' + (l.notice === "sold" ? "Sold out." : "No longer available.") + ' <button type="button" class="ui-btn ui-btn--danger" data-bag="remove" data-i="' + i + '">Remove</button></p>';
    else if (l.notice === "toomany") notice = '<p class="bl-notice" role="status">You can order up to 25 of one size. For more, ask us for a bulk quote. <button type="button" class="ui-btn ui-btn--quiet" data-bag="change" data-to="25" data-i="' + i + '">Change to 25</button></p>';
    else if (l.notice === "low") notice = '<p class="bl-notice" role="status">Only 2 left. <button type="button" class="ui-btn ui-btn--quiet" data-bag="change" data-to="2" data-i="' + i + '">Change to 2</button> <span class="tag-annot">example n</span></p>';
    else if (l.notice === "price") notice = '<p class="bl-notice" style="font-weight:400;color:var(--text-muted)" role="status">Price changed from ₹145 to ₹150 since you added it. <span class="tag-annot">example amounts</span></p>';
    var thumbCls = "bag-thumb" + (page === "cart" ? " bag-thumb--cart" : "") + (l.notice === "unavail" ? " line-out" : "");
    var name = l.notice === "unavail" ? '<p class="bl-name">' + esc(p.name) + "</p>" : '<a class="bl-name" href="#">' + esc(p.name) + "</a>";
    var total = l.unpriced ? "Price on WhatsApp" : inr(TG.lineTotal(l));
    var max = l.notice === "toomany" ? false : l.atMax;
    return '<li class="bag-line" data-i="' + i + '"><' + (l.notice === "unavail" ? "div" : 'a href="#" tabindex="-1" aria-hidden="true"') + ' class="' + thumbCls + '"><img src="' + TG.img(p.image) + '" alt="' + (l.notice === "unavail" ? esc(p.name) : "") + '" loading="lazy"></' + (l.notice === "unavail" ? "div" : "a") + ">" +
      '<div class="bl-main"><div class="bl-top"><div style="min-width:0">' + name + '<p class="bl-size">' + esc(v.label) + "</p></div>" +
      '<button type="button" class="ui-btn ui-btn--danger" data-bag="remove" data-i="' + i + '" aria-label="Remove ' + esc(p.name) + " (" + esc(v.label) + ')">Remove</button></div>' +
      '<div class="bl-row"><div class="stepper"><button type="button" class="ui-btn ui-btn--icon" data-bag="dec" data-i="' + i + '" aria-label="Decrease quantity ' + of + " " + esc(p.name) + '">' + I.minus + '</button><span aria-hidden="true">' + l.qty + '</span><button type="button" class="ui-btn ui-btn--icon" data-bag="inc" data-i="' + i + '" aria-label="Increase quantity ' + of + " " + esc(p.name) + '"' + (max ? ' aria-disabled="true"' : "") + ">" + I.plus + "</button></div>" +
      '<span class="bl-total" data-line-total>' + total + "</span></div>" + notice + "</div></li>";
  };
  /* Remove / Undo status text: BN-2 "Removed {name} ({size}). Undo", then BN-3 */
  TG.undoLine = function (removed, restored) {
    if (removed) return "<span>Removed " + esc(removed.name) + " (" + esc(removed.label) + ').</span><button type="button" class="ui-btn ui-btn--quiet" data-bag="undo" style="margin-block:-8px">Undo</button>';
    if (restored) return "<span>" + esc(restored.name) + " (" + esc(restored.label) + ") is back in your bag.</span>";
    return "";
  };
  /* Bag drawer markup. o: { lines, empty, wishHas, removed:{name,label}, unpriced } */
  TG.drawerHTML = function (o) {
    o = o || {};
    var lines = o.lines || [], n = lines.reduce(function (s, l) { return s + l.qty; }, 0);
    var unpriced = lines.some(function (l) { return l.unpriced; });
    var excluded = lines.some(function (l) { return !TG.counted(l) && !l.unpriced; });
    var sub = TG.subtotal(lines);
    var body = lines.length === 0
      ? '<div style="min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding-block:48px"><div class="empty-panel" style="border:0;background:transparent;padding:0"><div class="icon-tile">' + I.bag + '</div><h3 id="bag-empty-h" tabindex="-1">Your bag is empty</h3><p>Add masalas, pindi vantalu, sarees or gift boxes and they’ll appear here.</p>' +
        '<div class="actions" style="flex-direction:column"><a class="ui-btn ui-btn--primary ui-btn--md" href="#">Shop Telanganam Kitchen</a><a class="ui-btn ui-btn--quiet" href="#">Browse handlooms</a>' + (o.wishHas ? '<a class="ui-btn ui-btn--quiet" href="#">See your saved items</a>' : "") + "</div></div></div>"
      : '<ul data-bag-lines>' + lines.map(function (l, i) { return TG.bagLine(l, i, "drawer"); }).join("") + "</ul>";
    var undo = '<p class="status-line" data-undo style="color:var(--text-primary);padding-top:8px;flex-wrap:wrap">' + TG.undoLine(o.removed, o.restored) + "</p>";
    var foot = lines.length === 0 ? "" :
      '<div class="drawer-foot"><div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px"><span style="font-size:15px;color:var(--text-muted)">Subtotal</span><span style="font-size:24px;font-weight:600" class="tabular-nums" data-subtotal>' + (unpriced ? "Price on WhatsApp" : inr(sub)) + "</span></div>" +
      (excluded ? '<p style="font-size:14px;font-weight:500;color:var(--semantic-error)">Sold-out and withdrawn items, and anything above the stock left, are not in this total.</p>' : "") +
      '<p style="font-size:14px;color:var(--text-muted);line-height:1.45">Delivery is added at checkout. There is no online payment yet: we confirm your order and send a UPI link. <a href="#" style="text-underline-offset:4px">How delivery works</a></p>' +
      '<a class="ui-btn ui-btn--primary ui-btn--lg ui-btn--full" href="#" data-checkout-label>' + (unpriced ? "Go to checkout" : 'Go to checkout · <span data-checkout-amt>' + inr(sub) + "</span>") + "</a>" +
      '<div style="display:flex;flex-wrap:wrap;gap:8px"><a class="ui-btn ui-btn--secondary ui-btn--md" href="#" style="flex:1 1 auto;padding-inline:12px">View full bag</a><button type="button" class="ui-btn ui-btn--whatsapp ui-btn--md" style="flex:1 1 auto;padding-inline:12px">' + I.message + "<span>Order on WhatsApp</span></button></div></div>";
    return '<div class="overlay" id="bag-drawer" aria-hidden="true"><button type="button" class="scrim" data-close-overlay aria-label="Close shopping bag" tabindex="-1"></button>' +
      '<aside class="drawer" role="dialog" aria-modal="true" aria-label="Your bag" data-page-theme="light">' +
      '<div class="drawer-head"><div style="display:flex;align-items:center;gap:8px"><span style="color:var(--text-muted);display:flex">' + I.bag.replace("<svg ", '<svg style="width:16px;height:16px" ') + '</span><h2 class="h-sub" style="font-size:18px">Your bag</h2><span class="tabular-nums muted" style="font-size:14px" data-bag-count>(' + n + ')</span></div>' +
      '<button type="button" class="ui-btn ui-btn--icon" data-close-overlay aria-label="Close bag" style="margin-right:-8px">' + I.close + "</button></div>" +
      (lines.length && !unpriced ? '<div style="padding:12px 24px;border-bottom:1px solid var(--border);background:var(--surface)" data-meter>' + TG.meter(sub) + "</div>" : "") +
      '<div class="drawer-body">' + undo + body + "</div>" + foot + "</aside></div>";
  };

  /* ---------- bag controller: drawer (and /cart via o.onChange) ----------
     TG.bag.init({ lines, wishHas, mount, onChange }) renders the drawer into
     mount and handles data-bag actions: inc, dec, remove, undo, change. */
  TG.bag = {
    lines: [], removed: null, timer: null, opts: {},
    init: function (o) {
      this.opts = o || {}; this.lines = (o.lines || []).map(function (l) { var c = {}; for (var k in l) c[k] = l[k]; return c; });
      this.render(false);
      TG.count.bag = this.count(); TG.setBadge("bag", TG.count.bag, false);
    },
    count: function () { return this.lines.reduce(function (s, l) { return s + l.qty; }, 0); },
    render: function (keepOpen) {
      var mount = this.opts.mount || document.getElementById("overlays");
      if (!mount) return;
      var wasOpen = keepOpen && document.querySelector("#bag-drawer.is-open");
      var holder = document.getElementById("bag-holder");
      if (!holder) { holder = document.createElement("div"); holder.id = "bag-holder"; mount.appendChild(holder); }
      holder.innerHTML = TG.drawerHTML({ lines: this.lines, wishHas: this.opts.wishHas, removed: this.removed, restored: this.restored });
      if (wasOpen) { var d = document.getElementById("bag-drawer"); d.classList.add("is-open"); d.removeAttribute("aria-hidden"); }
      if (this.opts.onChange) this.opts.onChange(this);
    },
    act: function (t) {
      var a = t.dataset.bag, i = +t.dataset.i, l = this.lines[i], self = this, scope = t.closest("#bag-drawer") ? "#bag-drawer " : "[data-cart-root] ";
      var p = l && P[l.slug], v = l && p.variants[l.v];
      var prevSub = TG.subtotal(this.lines);
      if (a === "inc" || a === "dec") {
        l.qty += a === "inc" ? 1 : -1;
        if (l.qty < 1) { a = "remove"; l.qty = 1; }
        else { if (l.notice === "toomany" && l.qty <= 25) delete l.notice; TG.announce(p.name + ", " + v.w + ": " + l.qty + " in your bag"); }
      }
      if (a === "change") { l.qty = +t.dataset.to; delete l.notice; TG.announce(p.name + ", " + v.w + ": " + l.qty + " in your bag"); }
      if (a === "remove") {
        this.removed = { name: p.name, label: v.label, line: this.lines.splice(i, 1)[0], at: i }; this.restored = null;
        clearTimeout(this.timer);
        this.timer = setTimeout(function () { self.removed = null; var u = document.querySelector("[data-undo]"); if (u) u.innerHTML = ""; if (self.opts.onChange) self.opts.onChange(self); }, 5000);
        TG.announce("Removed " + p.name + " (" + v.label + ").");
      }
      if (a === "undo" && this.removed) {
        this.lines.splice(this.removed.at, 0, this.removed.line); var back = { name: this.removed.name, label: this.removed.label }; i = this.removed.at; this.removed = null; this.restored = back; clearTimeout(this.timer);
        TG.announce(back.name + " (" + back.label + ") is back in your bag."); // BN-3
        this.timer = setTimeout(function () { self.restored = null; var u = document.querySelector("[data-undo]"); if (u) u.innerHTML = ""; if (self.opts.onChange) self.opts.onChange(self); }, 5000);
      }
      this.render(true);
      TG.count.bag = this.count(); TG.setBadge("bag", TG.count.bag, a === "inc" || a === "undo");
      // roll the money that changed
      var sub = TG.subtotal(this.lines);
      if (sub !== prevSub) document.querySelectorAll("[data-subtotal],[data-checkout-amt]").forEach(function (el) { el.dataset.prev = TG.inr(prevSub); TG.roll(el, TG.inr(sub)); });
      // keep focus sensible
      var focusSel = a === "remove" ? (this.lines.length ? '[data-bag="undo"]' : "#bag-empty-h, [data-cart-empty-h]") : a === "undo" ? '[data-bag="remove"][data-i="' + i + '"]' : '[data-bag="' + a + '"][data-i="' + i + '"]';
      var f = document.querySelector(scope + focusSel) || document.querySelector(focusSel);
      if (f) f.focus();
    }
  };
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-bag]");
    if (t && t.getAttribute("aria-disabled") !== "true") TG.bag.act(t);
    var o = e.target.closest('[data-act="open-bag"]');
    if (o) TG.openOverlay(document.getElementById("bag-drawer"), o);
  });

  /* While a pinned bottom bar shows, focused items scroll clear of it (spec §0 Focus, review D6) */
  TG.barSpace = function (bar, on) {
    html.style.scrollPaddingBottom = on && bar ? bar.offsetHeight + "px" : "";
  };

  /* ---------- review toolbar (design chrome) ---------- */
  TG.params = new URLSearchParams(location.search);
  TG.embed = TG.params.get("embed") === "1";
  var hashState = (location.hash.match(/state=([\w-]+)/) || [])[1];
  TG.initViewer = function (cfg) {
    var states = cfg.states || [{ id: "default", label: "Default" }];
    var state = TG.params.get("state") || hashState || states[0].id;
    if (!states.some(function (s) { return s.id === state; })) state = states[0].id;
    var rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (TG.params.get("rm") === "1" || rmQuery.matches) html.classList.add("rm");
    if (TG.params.get("ann") === "0") html.classList.add("dz-no-annot");
    if (TG.embed) html.classList.add("dz-embed");
    var width = "full";
    var apply = function () { if (cfg.onState) cfg.onState(state); };
    if (!TG.embed) {
      var groups = {}, order = [];
      states.forEach(function (s) { var g = s.group || ""; if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(s); });
      var opts = order.map(function (g) {
        var o = groups[g].map(function (s) { return '<option value="' + s.id + '"' + (s.id === state ? " selected" : "") + ">" + esc(s.label) + "</option>"; }).join("");
        return g ? '<optgroup label="' + esc(g) + '">' + o + "</optgroup>" : o;
      }).join("");
      var bar = document.createElement("div");
      bar.className = "dz-bar"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Design review controls (not part of the design)");
      bar.innerHTML = '<div class="in"><a href="index.html">All designs</a><strong>' + esc(cfg.title) + "</strong>" +
        '<div class="grp" role="group" aria-label="Width">' + ["full", "375", "768", "1366", "all"].map(function (w) { return '<button type="button" data-w="' + w + '" aria-pressed="' + (w === "full") + '">' + (w === "full" ? "Full" : w === "all" ? "All three" : w) + "</button>"; }).join("") + "</div>" +
        '<div class="dz-state"><label for="dz-state">State</label><select id="dz-state">' + opts + "</select></div>" +
        '<label><input type="checkbox" id="dz-rm"' + (html.classList.contains("rm") ? " checked" : "") + "> Reduced motion</label>" +
        '<label><input type="checkbox" id="dz-ann" checked> Annotations</label></div>';
      document.body.insertBefore(bar, document.body.firstChild);
      var stage = document.createElement("div");
      stage.className = "dz-stage"; stage.innerHTML = '<div class="dz-frames"></div>';
      bar.after(stage);
      var frames = stage.firstChild;
      var src = function () {
        var base = location.href.split("#")[0].split("?")[0];
        return base + "?embed=1&state=" + state + (html.classList.contains("rm") ? "&rm=1" : "") + (html.classList.contains("dz-no-annot") ? "&ann=0" : "");
      };
      var build = function () {
        bar.querySelectorAll("[data-w]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.w === width)); });
        if (width === "full") { html.classList.remove("dz-framed"); frames.innerHTML = ""; return; }
        html.classList.add("dz-framed");
        var ws = width === "all" ? [375, 768, 1366] : [+width];
        var avail = Math.max(320, document.documentElement.clientWidth - 32 - 16 * (ws.length - 1));
        var total = ws.reduce(function (a, b) { return a + b; }, 0);
        var scale = Math.min(1, avail / total);
        var h = Math.max(480, window.innerHeight - bar.offsetHeight - 70);
        frames.innerHTML = ws.map(function (w) {
          return '<div class="dz-frame"><span>' + w + "px" + (scale < 1 ? " (shown at " + Math.round(scale * 100) + "%)" : "") + '</span><div class="clip" style="width:' + Math.round(w * scale) + "px;height:" + h + 'px"><iframe title="Design at ' + w + ' pixels wide" src="' + src() + '" style="width:' + w + "px;height:" + Math.round(h / scale) + "px;transform:scale(" + scale + ')"></iframe></div></div>';
        }).join("");
      };
      bar.addEventListener("click", function (e) { var b = e.target.closest("[data-w]"); if (b) { width = b.dataset.w; build(); } });
      bar.querySelector("#dz-state").addEventListener("change", function (e) {
        state = e.target.value;
        try { history.replaceState(null, "", "#state=" + state); } catch (err) { /* file:// */ }
        apply(); if (width !== "full") build();
      });
      bar.querySelector("#dz-rm").addEventListener("change", function (e) { html.classList.toggle("rm", e.target.checked); if (width !== "full") build(); });
      bar.querySelector("#dz-ann").addEventListener("change", function (e) { html.classList.toggle("dz-no-annot", !e.target.checked); if (width !== "full") build(); });
      window.addEventListener("resize", function () { if (width !== "full") build(); });
    }
    rmQuery.addEventListener && rmQuery.addEventListener("change", function (e) { html.classList.toggle("rm", e.matches); });
    // Header height for sticky offsets (SiteHeader.tsx:585 sets --header-h)
    var setH = function () { var h = document.getElementById("tg-header"); if (h) html.style.setProperty("--header-h", h.offsetHeight + "px"); };
    window.addEventListener("resize", setH);
    apply();
    setH(); requestAnimationFrame(setH); // after onState has drawn the header (review m11)
    return { get state() { return state; } };
  };

  /* ---------- footer newsletter demo (FT-4, FT-5, FT-7) ---------- */
  document.addEventListener("submit", function (e) {
    var f = e.target.closest('[data-act-form="newsletter"]');
    if (!f) return;
    e.preventDefault();
    var input = f.querySelector("input"), err = f.querySelector("#nl-err"), msg = f.querySelector("#nl-msg"), btn = f.querySelector("button[type=submit]");
    var ok = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.value.trim());
    if (!ok) {
      input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", "nl-err-t");
      err.innerHTML = '<span class="field-error field-error--inverse" id="nl-err-t">' + I.alert + "Enter an email address like name@example.com.</span>";
      input.focus(); return;
    }
    input.removeAttribute("aria-invalid"); err.innerHTML = "";
    btn.setAttribute("aria-busy", "true"); btn.querySelectorAll("[data-on]").forEach(function (s, k) { s.dataset.on = String(k === 1); });
    setTimeout(function () {
      btn.removeAttribute("aria-busy"); btn.querySelectorAll("[data-on]").forEach(function (s, k) { s.dataset.on = String(k === 0); });
      msg.textContent = "You’re on the list. See you at the next festival!"; input.value = "";
    }, 1200);
  });
})();

/* ==========================================================================
   BATCH 2 additions (ui-designer, 10 December 2026). Appended only: nothing
   above was changed. Shared by events.html, book.html, order.html,
   wishlist.html and content.html.
   - TG.crumbs: breadcrumb (batch 1 .breadcrumb look)
   - TG.wa: the WhatsApp message dialog while the number is blank (spec
     §10.1, WA-1 to WA-6), with focus trap, Escape and focus return
   - TG.booking: BookingForm (copy BK-4 to BK-17, enquiry-rules.ts), used
     on /book and /events/catering, with every form state
   ========================================================================== */
(function () {
  "use strict";
  var TG = window.TG, I = TG.icon, esc = TG.esc, html = document.documentElement;

  I.star = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8L12 3.2Z"/></svg>';
  I.printer = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M7 14h10v6H7z"/></svg>';

  /* ---------- breadcrumb ---------- */
  TG.crumbs = function (items) {
    return '<nav aria-label="Breadcrumb" class="breadcrumb"><ol>' + items.map(function (c) {
      return "<li>" + (c[1] ? '<a href="#">' + esc(c[0]) + "</a>" : '<span aria-current="page">' + esc(c[0]) + "</span>") + "</li>";
    }).join("") + "</ol></nav>";
  };

  /* ---------- WhatsApp message dialog (number blank, spec §10.1) ---------- */
  TG.wa = {
    html: function (o) {
      o = o || {};
      var routes = '<li><a class="ui-btn ui-btn--quiet" href="#" data-close-overlay>Track your order</a></li>' +
        '<li><a class="ui-btn ui-btn--quiet" href="#" data-close-overlay>Send an enquiry</a><span>for events, bulk orders or a price question; our team calls you on the number you give</span></li>' +
        (o.bagHas ? '<li><a class="ui-btn ui-btn--quiet" href="#" data-close-overlay>Go to checkout</a></li>' : "");
      return '<div class="overlay overlay--center" id="wa-dialog" aria-hidden="true"><button type="button" class="scrim" data-close-overlay aria-label="Close message" tabindex="-1"></button>' +
        '<div class="dialog-panel" role="dialog" aria-modal="true" aria-labelledby="wa-title" data-page-theme="light">' +
        '<div class="dialog-head"><div style="display:flex;gap:12px;min-width:0"><span class="ico">' + I.message + '</span><div style="min-width:0"><h2 id="wa-title">Your message is ready</h2>' +
        "<p>Copy this message to keep it. Our WhatsApp number isn’t on the site yet, so use one of these instead:</p></div></div>" +
        '<button type="button" class="ui-btn ui-btn--icon" data-close-overlay aria-label="Close" style="margin:-10px -10px 0 0">' + I.close + "</button></div>" +
        '<ul class="dialog-routes">' + routes + "</ul>" +
        '<pre class="dialog-msg" data-wa-msg>' + esc(o.message || "Namaste Telanganam. I have a question:") + "</pre>" +
        '<p data-wa-fail role="alert" style="margin-top:12px">' + (o.copyFailed ? '<span class="field-error">' + I.alert + "Couldn’t copy. Select the message and copy it yourself.</span>" : "") + "</p>" +
        '<div class="dialog-actions"><button type="button" class="ui-btn ui-btn--secondary ui-btn--md" data-wa-copy><span class="ui-btn__stack"><span data-on="true">Copy message</span><span data-on="false">' + I.check + "Copied</span></span></button>" +
        '<button type="button" class="ui-btn ui-btn--secondary ui-btn--md" data-close-overlay>Close</button></div>' +
        '<p class="dz-annot" style="margin-top:16px">Shown only while the WhatsApp number is blank (Q1). WA-1, WA-2, WA-6 links (checkout only when the bag has items), WA-5 Copy (focused on open), WA-3 Close. Once the number is set, WA-2 and WA-6 go and the button opens wa.me with no dialog.</p>' +
        "</div></div>";
    },
    open: function (o, opener) {
      o = o || {};
      var holder = document.getElementById("wa-holder");
      if (!holder) { holder = document.createElement("div"); holder.id = "wa-holder"; document.body.appendChild(holder); }
      holder.innerHTML = TG.wa.html(o);
      var el = document.getElementById("wa-dialog");
      void el.offsetWidth;
      TG.openOverlay(el, opener || document.activeElement, "[data-wa-copy]");
    }
  };
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-wa-copy]");
    if (!c) return;
    var msg = document.querySelector("[data-wa-msg]"), fail = document.querySelector("[data-wa-fail]");
    var ok = function () {
      c.querySelectorAll("[data-on]").forEach(function (s, k) { s.dataset.on = String(k === 1); });
      fail.innerHTML = "";
      setTimeout(function () { c.querySelectorAll("[data-on]").forEach(function (s, k) { s.dataset.on = String(k === 0); }); }, 2000);
    };
    var bad = function () { fail.innerHTML = '<span class="field-error">' + I.alert + "Couldn’t copy. Select the message and copy it yourself.</span>"; };
    if (c.dataset.forceFail) { bad(); return; }
    try { navigator.clipboard.writeText(msg.textContent).then(ok, bad); } catch (err) { bad(); }
  });

  /* ---------- booking form (BookingForm.tsx, enquiry-rules.ts) ---------- */
  TG.BK = {
    SERVICES: ["Telangana catering", "Dawath at home", "Corporate event", "Cultural event", "Maisamma / Yellamma festival", "Folk performance", "Neera / Padi station", "Pindi vantalu (festival / bulk order)", "Pochampally handlooms", "Other enquiry"],
    STYLES: [["", "Not sure yet: decide on the call"], ["Traditional istharaku floor seating", "Traditional istharaku floor seating"], ["Buffet setup", "Buffet setup"], ["Packed corporate or home thalis", "Packed corporate or home thalis"], ["Live station or artists only", "Live station or artists only"]],
    DISHES: [["Bagara annam", "Veg"], ["Jonna rotte", "Veg"], ["Mutton curry", "Non-Veg"], ["Natukodi pulusu", "Non-Veg"], ["Mutton dalcha", "Non-Veg"], ["Talakaya kura", "Non-Veg"], ["Boti curry", "Non-Veg"], ["Chicken fry", "Non-Veg"], ["Billala pulusu", "Veg"], ["Pachi pulusu", "Veg"], ["Sarva pindi", "Veg"], ["Sakinalu & Ariselu", "Veg"]]
  };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var todayStr = function () { var d = new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var phoneOk = function (raw) { var d = String(raw).replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, ""); return /^[6-9]\d{9}$/.test(d) ? d : ""; };

  TG.waBookingMessage = function (v, ref) {
    var date = v.date ? new Date(v.date + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "Not decided";
    return ["Namaste Telanganam. I would like to enquire / book:", "Service: " + v.service, "Date: " + date, "Guests: " + (v.guests.trim() || "Not sure yet"), "Area / Venue: " + (v.area.trim() || "-"),
      v.style ? "Serving style: " + v.style : "", v.dishes.length ? "Dishes of interest: " + v.dishes.join(", ") : "", "Name: " + v.name, "Phone: " + v.phone, v.notes.trim() ? "Notes: " + v.notes.trim() : ""]
      .filter(Boolean).join("\n") + "\nReference: " + ref;
  };

  /* TG.booking(root, o) -> api
     o: { idp, dishMode: "chips" | "summary", values, sendResult: "ok" | "device" | "server",
          onReset(), onChange(v) } */
  TG.booking = function (root, o) {
    o = o || {};
    var idp = o.idp || "bk";
    var blank = function () { return { service: "", date: "", guests: "", area: "", style: "", dishes: [], name: "", phone: "", notes: "", offers: false }; };
    var S = { v: blank(), touched: {}, show: false, mode: "form", ref: "ENQ-261210-K7Q2", server: false, srv: {}, deviceOnly: false };
    var api = { S: S };
    var id = function (k) { return idp + "-" + k; };

    var errors = function () {
      var v = S.v, e = {};
      if (!v.service) e.service = "Choose what you need from the list.";
      if (v.date && v.date < todayStr()) e.date = "Choose today or a later date.";
      if (String(v.guests).trim()) { var n = Number(v.guests); if (!Number.isInteger(n) || n < 1) e.guests = "Enter the number of guests as a whole number."; else if (n > 5000) e.guests = "For more than 5,000 guests, tell us in the notes."; }
      var nm = v.name.trim(); if (!nm) e.name = "Enter your name."; else if (nm.length < 2) e.name = "Enter your full name.";
      if (!v.phone.trim()) e.phone = "Enter your mobile number."; else if (!phoneOk(v.phone)) e.phone = "Enter a 10-digit Indian mobile number.";
      for (var k in S.srv) if (!e[k]) e[k] = S.srv[k];
      return e;
    };
    var ORDER = ["service", "date", "guests", "name", "phone"];

    var dishesHTML = function () {
      var v = S.v;
      if (o.dishMode === "summary") {
        return '<div class="field"><p id="' + id("dl") + '">Dishes you’d like (optional)</p><div class="dish-summary" id="' + id("dsum") + '">' +
          (v.dishes.length ? '<ul aria-labelledby="' + id("dl") + '">' + v.dishes.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>" : '<p class="muted">Tap dishes to add them to your enquiry.</p>') + "</div></div>";
      }
      return '<div class="field" role="group" aria-labelledby="' + id("dl") + '"><p id="' + id("dl") + '">Dishes you’d like (optional)</p><div style="display:flex;flex-wrap:wrap;gap:8px">' +
        TG.BK.DISHES.map(function (d) { return '<button type="button" class="ui-btn ui-btn--chip ui-btn--sm" aria-pressed="' + (v.dishes.indexOf(d[0]) > -1) + '" data-bk-dish="' + esc(d[0]) + '">' + esc(d[0]) + "</button>"; }).join("") + "</div></div>";
    };

    var formHTML = function () {
      var v = S.v, e = errors(), sending = S.mode === "sending";
      var show = function (k) { return !!e[k] && (S.touched[k] || S.show || !!S.srv[k]); };
      var at = function (k, hint) {
        var d = [hint ? id(k) + "-h" : "", show(k) ? id(k) + "-e" : ""].filter(Boolean).join(" ");
        return ' id="' + id(k) + '" name="' + k + '" data-bk-f="' + k + '"' + (show(k) ? ' aria-invalid="true"' : "") + (d ? ' aria-describedby="' + d + '"' : "");
      };
      var err = function (k) { return show(k) ? '<p class="field-error" id="' + id(k) + '-e">' + I.alert + esc(e[k]) + "</p>" : ""; };
      var lab = function (k, t) { return '<label for="' + id(k) + '">' + t + "</label>"; };
      var opt = function (val, label, cur) { return '<option value="' + esc(val) + '"' + (val === cur ? " selected" : "") + ">" + esc(label) + "</option>"; };
      return '<form class="surface-card bk-form" novalidate data-bk-form style="display:grid;gap:16px">' +
        '<div class="field">' + lab("service", "What do you need? *") + '<select class="ui-field"' + at("service") + ">" + opt("", "Choose a service", v.service) + TG.BK.SERVICES.map(function (s) { return opt(s, s, v.service); }).join("") + "</select>" + err("service") + "</div>" +
        '<div class="bk-two"><div class="field">' + lab("date", "Event date (if you know it)") + '<input class="ui-field" type="date"' + at("date") + ' value="' + esc(v.date) + '">' + err("date") + "</div>" +
        '<div class="field">' + lab("guests", "Number of guests (roughly)") + '<input class="ui-field tabular-nums" type="number" inputmode="numeric" min="1" max="5000" placeholder="e.g. 150"' + at("guests") + ' value="' + esc(v.guests) + '">' + err("guests") + "</div></div>" +
        '<div class="bk-two"><div class="field">' + lab("area", "Area or venue") + '<input class="ui-field" type="text" placeholder="e.g. Kompally, Hyderabad"' + at("area") + ' value="' + esc(v.area) + '"></div>' +
        '<div class="field">' + lab("style", "Serving style") + '<select class="ui-field"' + at("style") + ">" + TG.BK.STYLES.map(function (s) { return opt(s[0], s[1], v.style); }).join("") + "</select></div></div>" +
        dishesHTML() +
        '<div class="bk-two"><div class="field">' + lab("name", "Your name *") + '<input class="ui-field" type="text" autocomplete="name" placeholder="Full name"' + at("name") + ' value="' + esc(v.name) + '">' + err("name") + "</div>" +
        '<div class="field">' + lab("phone", "Mobile number (WhatsApp) *") + '<input class="ui-field" type="tel" inputmode="tel" autocomplete="tel" placeholder="10-digit mobile"' + at("phone") + ' value="' + esc(v.phone) + '">' + err("phone") + "</div></div>" +
        '<div class="field">' + lab("notes", "Anything else? (optional)") + '<textarea class="ui-field" rows="3" maxlength="1000" placeholder="Veg / non-veg preferences, dappu or Neera station add-ons…"' + at("notes") + ">" + esc(v.notes) + "</textarea></div>" +
        '<label class="check-row"><input type="checkbox" data-bk-f="offers"' + (v.offers ? " checked" : "") + "><span>Send me offers and festival updates on WhatsApp or email. You can stop any time.</span></label>" +
        '<p style="margin-top:-8px;font-size:14px;color:var(--text-muted)">We use your details to reply to this enquiry. See our <a class="text-link" href="#">privacy policy</a>.</p>' +
        (S.server ? '<div class="form-alert" role="alert">' + I.alert + "<div><p>Please check the highlighted fields.</p></div></div>" : "") +
        '<button type="submit" class="ui-btn ui-btn--primary ui-btn--lg ui-btn--full"' + (sending ? ' aria-busy="true" aria-disabled="true"' : "") + '><span class="ui-btn__stack"><span data-on="' + !sending + '">Send enquiry</span><span data-on="' + sending + '">' + I.spinner + "Sending your enquiry…</span></span></button>" +
        "</form>";
    };

    var doneHTML = function () {
      return '<div class="surface-card bk-done" style="display:grid;gap:16px"><div class="success-box status-msg" role="status">' + I.check + '<div><h2 id="' + id("done-h") + '" tabindex="-1">Enquiry sent</h2>' +
        '<p>Your reference is <span class="mono" style="white-space:nowrap">' + esc(S.ref) + "</span>. Our team will call you on " + esc(phoneOk(S.v.phone) || S.v.phone) + " to plan the details.</p></div></div>" +
        (S.deviceOnly ? '<div class="notice">' + I.info + "<p>Our server could not be reached, so this enquiry is saved on this device only. Please also send it on WhatsApp below so it reaches us.</p></div>" : "") +
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px"><button type="button" class="ui-btn ui-btn--whatsapp ui-btn--md" data-bk-wa>' + I.message + "<span>Also send it on WhatsApp</span></button>" +
        '<button type="button" class="ui-btn ui-btn--quiet" data-bk-new>Start a new enquiry</button></div></div>';
    };

    var loadingHTML = function () {
      return '<div class="surface-card"><p class="status-line" role="status" style="padding:20px 20px 0">' + I.spinner + 'Loading the enquiry form…</p><div class="sk-form" aria-hidden="true">' +
        [0, 1, 2, 3, 4, 5].map(function () { return '<div class="sk-bar" style="width:35%"></div><div class="ui-skeleton" style="height:48px;border-radius:4px"></div>'; }).join("") +
        '<div class="ui-skeleton" style="height:52px;border-radius:4px"></div></div></div>';
    };

    api.render = function () {
      root.innerHTML = S.mode === "loading" ? loadingHTML() : S.mode === "done" ? doneHTML() : formHTML();
      if (o.onChange) o.onChange(S.v);
    };
    var rendering = false;
    api.rerender = function (focusId) {
      var a = document.activeElement, fid = focusId || (a && root.contains(a) && a.id), pos = null;
      try { pos = a && a.selectionStart; } catch (x) { pos = null; }
      rendering = true; api.render(); rendering = false;
      if (fid) { var el = document.getElementById(fid); if (el) { el.focus({ preventScroll: true }); try { if (pos != null) el.setSelectionRange(pos, pos); } catch (x) { /* not text */ } } }
    };
    api.set = function (patch) { for (var k in patch) S[k] = patch[k]; api.render(); };
    api.setValues = function (patch, silent) { for (var k in patch) S.v[k] = patch[k]; if (!silent) api.rerender(); };
    api.updateDishes = function (list) {
      S.v.dishes = list.slice();
      var box = document.getElementById(id("dsum"));
      if (box && S.mode !== "done") box.innerHTML = S.v.dishes.length ? '<ul aria-labelledby="' + id("dl") + '">' + S.v.dishes.map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul>" : '<p class="muted">Tap dishes to add them to your enquiry.</p>';
    };
    api.errors = errors;
    api.focusFirstError = function () {
      var e = errors();
      for (var i = 0; i < ORDER.length; i++) if (e[ORDER[i]]) { var el = document.getElementById(id(ORDER[i])); if (el) { el.focus({ preventScroll: true }); el.scrollIntoView({ block: "center", behavior: html.classList.contains("rm") ? "auto" : "smooth" }); } return; }
    };
    api.reset = function () {
      S.v = blank(); S.touched = {}; S.show = false; S.mode = "form"; S.server = false; S.srv = {}; S.deviceOnly = false;
      if (o.onReset) o.onReset();
      api.render();
      var f = document.getElementById(id("service")); if (f) f.focus();
    };
    api.submit = function () {
      if (S.mode === "sending") return;
      S.server = false; S.srv = {};
      var e = errors();
      if (Object.keys(e).length) { S.show = true; api.render(); api.focusFirstError(); return; }
      S.mode = "sending"; api.rerender();
      setTimeout(function () {
        if (o.sendResult === "server") {
          S.mode = "form"; S.server = true; S.srv = { phone: "Enter a 10-digit Indian mobile number." }; S.show = true; api.render();
          var al = root.querySelector(".form-alert"); if (al) al.scrollIntoView({ block: "center" }); api.focusFirstError(); return;
        }
        S.mode = "done"; S.deviceOnly = o.sendResult === "device"; api.render();
        var h = document.getElementById(id("done-h")); if (h) { h.focus({ preventScroll: true }); h.scrollIntoView({ block: "center", behavior: html.classList.contains("rm") ? "auto" : "smooth" }); }
      }, 1300);
    };

    root.addEventListener("input", function (ev) {
      var k = ev.target.dataset && ev.target.dataset.bkF; if (!k) return;
      S.v[k] = ev.target.type === "checkbox" ? ev.target.checked : ev.target.value;
      if (S.srv[k]) delete S.srv[k];
      var showing = !!ev.target.getAttribute("aria-invalid");
      if (showing && !errors()[k]) api.rerender();
      if (o.onChange) o.onChange(S.v);
    });
    root.addEventListener("change", function (ev) {
      var k = ev.target.dataset && ev.target.dataset.bkF; if (!k) return;
      S.v[k] = ev.target.type === "checkbox" ? ev.target.checked : ev.target.value;
      if (ev.target.tagName === "SELECT" && ev.target.getAttribute("aria-invalid") && !errors()[k]) api.rerender();
      if (o.onChange) o.onChange(S.v);
    });
    root.addEventListener("focusin", function (ev) { if (ev.target.type === "date") ev.target.min = todayStr(); });
    root.addEventListener("focusout", function (ev) {
      var k = ev.target.dataset && ev.target.dataset.bkF; if (rendering || !k || k === "offers") return;
      if (!S.touched[k] && (ev.target.value || S.show)) { S.touched[k] = true; if (errors()[k]) setTimeout(function () { api.rerender(document.activeElement && document.activeElement.id); }, 0); }
    });
    root.addEventListener("submit", function (ev) { if (!ev.target.matches("[data-bk-form]")) return; ev.preventDefault(); api.submit(); });
    root.addEventListener("click", function (ev) {
      var d = ev.target.closest("[data-bk-dish]");
      if (d) { var n = d.dataset.bkDish, i = S.v.dishes.indexOf(n); if (i > -1) S.v.dishes.splice(i, 1); else S.v.dishes.push(n); d.setAttribute("aria-pressed", String(i === -1)); if (o.onChange) o.onChange(S.v); }
      if (ev.target.closest("[data-bk-new]")) api.reset();
      var w = ev.target.closest("[data-bk-wa]");
      if (w) TG.wa.open({ message: TG.waBookingMessage(S.v, S.ref) }, w);
    });
    return api;
  };
})();
