/* ===== EDIT THESE BEFORE GOING LIVE ===== */
const CONFIG = {
  // WhatsApp number with country code, digits only, e.g. "919876543210"
  whatsapp: "",
  // Phone number for the Call link, e.g. "+919876543210"
  phone: "",
  // Instagram page link
  instagram: "",
  // true while the photos in /images are AI-made placeholders: shows a small "Illustrative photo" tag on them.
  // Set to false once you replace them with your own real photos.
  illustrativePhotos: true,
};

// Products. Set price to a number (in rupees) once fixed, or leave null to show "Price on WhatsApp".
const PRODUCTS = {
  masalas: [
    { id: "mutton-masala", name: "Mutton Masala", te: "మటన్ మసాలా", desc: "Our home-style mutton curry masala, ground the Pakka Telangana way.", unit: "pack", price: null, visual: "v-mutton" },
    { id: "chicken-masala", name: "Chicken Masala", te: "చికెన్ మసాలా", desc: "For chicken curry and fry with real Telangana heat.", unit: "pack", price: null, visual: "v-chicken" },
    { id: "boti-masala", name: "Boti Masala", te: "బోటీ మసాలా", desc: "Made for boti curry, the Telangana dawath favourite.", unit: "pack", price: null, visual: "v-mutton" },
    { id: "talakaya-masala", name: "Talakaya Masala", te: "తలకాయ మసాలా", desc: "For talakaya kura, slow-cooked the old way.", unit: "pack", price: null, visual: "v-talakaya" },
  ],
  pindi: [
    { id: "sakinalu", name: "Sakinalu", te: "సకినాలు", desc: "Rice flour, sesame and ajwain spirals, the Sankranti favourite.", unit: "box", price: null, visual: "v-savoury" },
    { id: "chekkalu", name: "Chekkalu", te: "చెక్కలు", desc: "Crunchy rice-flour crackers with chana dal and chilli.", unit: "box", price: null, visual: "v-savoury" },
    { id: "murukulu", name: "Murukulu", te: "మురుకులు", desc: "Crisp rice-flour spirals, pressed and fried fresh.", unit: "box", price: null, visual: "v-savoury" },
    { id: "ariselu", name: "Ariselu", te: "అరిసెలు", desc: "Soft rice flour and jaggery sweet, topped with sesame.", unit: "box", price: null, visual: "v-sweet" },
    { id: "garijalu", name: "Garijalu", te: "గరిజెలు", desc: "Crisp half-moon pastries with a sweet filling.", unit: "box", price: null, visual: "v-sweet" },
    { id: "bellam-gavvalu", name: "Bellam Gavvalu", te: "బెల్లం గవ్వలు", desc: "Little shell-shaped bites coated in jaggery.", unit: "box", price: null, visual: "v-sweet" },
    { id: "nuvvula-undalu", name: "Nuvvula Undalu", te: "నువ్వుల ఉండలు", desc: "Sesame and jaggery laddus, made the old way.", unit: "box", price: null, visual: "v-sweet" },
    { id: "sunnundalu", name: "Sunnundalu", te: "సున్నుండలు", desc: "Roasted urad dal laddus with jaggery and ghee.", unit: "box", price: null, visual: "v-sweet" },
  ],
  looms: [
    { id: "ikat-silk-saree", name: "Pochampally Ikat Silk Saree", te: "పోచంపల్లి పట్టు చీర", desc: "Handwoven silk ikat from Pochampally weavers.", unit: "saree", price: null, visual: "v-ikat" },
    { id: "ikat-cotton-saree", name: "Pochampally Ikat Cotton Saree", te: "పోచంపల్లి కాటన్ చీర", desc: "Light, everyday ikat in cotton.", unit: "saree", price: null, visual: "v-ikat2" },
    { id: "ikat-dupatta", name: "Ikat Dupatta", te: "ఇక్కత్ దుపట్టా", desc: "Classic double-ikat patterns to pair with anything.", unit: "dupatta", price: null, visual: "v-ikat3" },
    { id: "ikat-fabric", name: "Ikat Fabric", te: "ఇక్కత్ బట్ట", desc: "Pochampally ikat by the metre, for kurtas and more.", unit: "metre", price: null, visual: "v-ikat" },
  ],
};
/* ======================================== */

const cart = new Map(); // id -> { product, qty }
const allProducts = [...PRODUCTS.masalas, ...PRODUCTS.pindi, ...PRODUCTS.looms];

function priceText(p) {
  return typeof p.price === "number" ? `₹${p.price.toLocaleString("en-IN")} / ${p.unit}` : "Price on WhatsApp";
}

function renderProducts(listId, items) {
  const grid = document.getElementById(listId);
  grid.innerHTML = items.map(p => `
    <article class="product">
      <div class="product-visual ${p.visual}" data-photo="images/${p.id}.jpg"><span class="label">${p.te}</span></div>
      <div class="product-body">
        <h4>${p.name}</h4>
        <p>${p.desc}</p>
        <div class="product-meta">
          <span class="price">${priceText(p)}</span>
          <div class="qty" aria-label="Quantity for ${p.name}">
            <button type="button" data-act="dec" data-id="${p.id}" aria-label="Remove one ${p.name}">−</button>
            <output id="q-${p.id}">0</output>
            <button type="button" data-act="inc" data-id="${p.id}" aria-label="Add one ${p.name}">+</button>
          </div>
        </div>
      </div>
    </article>`).join("");
}

function updateCart() {
  let count = 0;
  const lines = [];
  for (const { product, qty } of cart.values()) {
    count += qty;
    lines.push(`<li><span>${product.name}</span><span>× ${qty}</span></li>`);
  }
  allProducts.forEach(p => {
    const out = document.getElementById(`q-${p.id}`);
    if (out) out.textContent = cart.get(p.id)?.qty || 0;
  });
  const box = document.getElementById("cart");
  box.hidden = count === 0;
  document.body.classList.toggle("cart-open", count > 0);
  document.getElementById("cartCount").textContent = `${count} item${count === 1 ? "" : "s"} in your order`;
  document.getElementById("cartList").innerHTML = lines.join("");
  if (count === 0) {
    document.getElementById("cartPanel").hidden = true;
    document.getElementById("cartToggle").setAttribute("aria-expanded", "false");
  }
}

function openWhatsApp(message) {
  if (!CONFIG.whatsapp) {
    alert("The WhatsApp number isn't set yet. Add it in script.js (CONFIG.whatsapp) before going live.\n\nThis is the message that would be sent:\n\n" + message);
    return;
  }
  const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener");
}

document.addEventListener("click", e => {
  const btn = e.target.closest("[data-act]");
  if (btn) {
    const p = allProducts.find(x => x.id === btn.dataset.id);
    const current = cart.get(p.id)?.qty || 0;
    const next = btn.dataset.act === "inc" ? current + 1 : Math.max(0, current - 1);
    if (next === 0) cart.delete(p.id); else cart.set(p.id, { product: p, qty: next });
    updateCart();
    return;
  }
  const svcLink = e.target.closest("[data-service]");
  if (svcLink) {
    const select = document.getElementById("serviceSelect");
    select.value = svcLink.dataset.service;
  }
});

document.getElementById("cartToggle").addEventListener("click", e => {
  const panel = document.getElementById("cartPanel");
  panel.hidden = !panel.hidden;
  e.currentTarget.setAttribute("aria-expanded", String(!panel.hidden));
  e.currentTarget.textContent = panel.hidden ? "View order" : "Hide";
});

document.getElementById("cartSend").addEventListener("click", () => {
  const items = [...cart.values()].map(({ product, qty }) => `• ${product.name} × ${qty}`).join("\n");
  openWhatsApp(`Namaste Telanganam! I'd like to order:\n${items}\n\nPlease share the price and delivery details.`);
});

document.getElementById("bookForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  const err = document.getElementById("formError");
  const get = k => (f.get(k) || "").toString().trim();
  if (!get("service") || !get("name") || !get("phone")) {
    err.textContent = "Please choose a service and add your name and phone.";
    return;
  }
  err.textContent = "";
  const date = get("date") ? new Date(get("date") + "T00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "Not decided";
  const msg = [
    "Namaste Telanganam! I'd like to book:",
    `Service: ${get("service")}`,
    `Date: ${date}`,
    `Guests: ${get("guests") || "Not sure yet"}`,
    `Area / venue: ${get("area") || "-"}`,
    `Name: ${get("name")}`,
    `Phone: ${get("phone")}`,
    get("notes") ? `Notes: ${get("notes")}` : "",
  ].filter(Boolean).join("\n");
  openWhatsApp(msg);
});

// Mobile nav
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("site-nav");
toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});
nav.addEventListener("click", e => {
  if (e.target.closest("a")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
});

// Footer links
document.querySelectorAll(".js-wa-link").forEach(a => {
  a.addEventListener("click", ev => { ev.preventDefault(); openWhatsApp("Namaste Telanganam!"); });
});
document.querySelectorAll(".js-call-link").forEach(a => {
  if (CONFIG.phone) a.href = `tel:${CONFIG.phone}`; else a.addEventListener("click", ev => { ev.preventDefault(); alert("Phone number not set yet (CONFIG.phone in script.js)."); });
});
document.querySelectorAll(".js-insta-link").forEach(a => {
  if (CONFIG.instagram) a.href = CONFIG.instagram; else a.style.display = "none";
});
document.getElementById("year").textContent = new Date().getFullYear();

renderProducts("masalas", PRODUCTS.masalas);
renderProducts("pindi", PRODUCTS.pindi);
renderProducts("looms", PRODUCTS.looms);
updateCart();

// Photo slots: if a photo with the expected name exists in /images, show it instead of the illustration
document.querySelectorAll("[data-photo]").forEach(el => {
  const img = new Image();
  img.onload = () => {
    el.style.backgroundImage = `url("${el.dataset.photo}")`;
    el.classList.add("has-photo");
    if (CONFIG.illustrativePhotos) {
      const tag = document.createElement("span");
      tag.className = "ill-tag";
      tag.textContent = "Illustrative photo";
      el.appendChild(tag);
    }
  };
  img.src = el.dataset.photo;
});
