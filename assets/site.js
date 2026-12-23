/* Sihao Chen site: shared header, cart, checkout and page renderers.
   Prices live in assets/catalog.json (the checkout server reads the same file). */

/* ===== CONFIG ===== */
// Checkout server (Cloudflare Worker). Empty = checkout shows "opening soon".
const CHECKOUT_URL = "https://sihaochen-checkout.sihaochen599.workers.dev";
const IG = "https://www.instagram.com/ci278ci/";
const DM = "https://ig.me/m/ci278ci";
const EMAIL = "sihaochenart@gmail.com";

const ROOT = document.body.dataset.root || "./";
const PAGE = document.body.dataset.page || "";

/* ===== VISIT COUNTS (anonymous) =====
   Counts page views, add-to-cart and checkout clicks for Sihao's studio report.
   Only a random browser id is stored (no names, emails or IPs). Sihao's own browser is skipped
   after she opens the studio page once (it sets sc_notrack). */
const VID = (() => { try { let v = localStorage.getItem("sc_vid"); if (!v) { v = Math.random().toString(36).slice(2, 12); localStorage.setItem("sc_vid", v); } return v; } catch (_) { return ""; } })();
function track(k) {
  try { if (localStorage.getItem("sc_notrack")) return; } catch (_) {}
  const body = JSON.stringify({ k, p: location.pathname.replace(/index\.html$/, "") + location.hash, v: VID });
  const u = CHECKOUT_URL.replace(/\/$/, "") + "/t";
  try { if (navigator.sendBeacon && navigator.sendBeacon(u, new Blob([body], { type: "text/plain" }))) return; } catch (_) {}
  fetch(u, { method: "POST", body, keepalive: true }).catch(() => {});
}
const CART_KEY = "sc_cart_v1";

/* ===== SHOP DISPLAY (what each card shows; prices come from catalog) ===== */
// Photo of each postcard back, shown when the customer picks a version.
const VERSION_IMGS = { "Signed Print": "img/signed-backs.jpg", "Postcard": "" };
const SHOP = [
  {
    id: "mf", section: "linocut", title: "Middle Finger Mini Stamp", tag: "Stamp",
    img: "img/mf/1.jpg", alt: "Hand-carved middle finger mini stamp with its red print on a sticker",
    video: "img/video/mf.mp4", // reveal clip, shown first on the product page
    variantImgs: { "mf-stamp": ["img/mf/1.jpg", "img/mf/2.jpg", "img/mf/3.jpg", "img/mf/4.jpg", "img/mf/5.jpg"], "mf-kit": ["img/mf/kit.jpg"] },
    specs: ["1 original hand-carved stamp, about 1.2 × 1.2 in (3 × 3 cm)", "Kit adds 1 mini ink pad (random color) + 5 blank sticker sheets", "Designed & carved by me"],
    variants: [{ label: "Stamp only", sku: "mf-stamp" }, { label: "Stamp kit", sku: "mf-kit" }]
  },
  {
    id: "giant", section: "linocut", title: "Titan Postcard Series", tag: "Series of 7",
    cover: "img/giant/cover-g6.jpg", shape: "8/9", img: "img/giant/cover-2.jpg", alt: "Hand-printed titan postcards",
    gallery: ["img/giant/g1.jpg", "img/giant/g2.jpg", "img/giant/g3.jpg", "img/giant/g4.jpg", "img/giant/g5.jpg", "img/giant/g6.jpg", "img/giant/g7.jpg"],
    // The set and the envelope show their own photos (a video can be in the list too).
    variantImgs: {
      "giant-set": ["img/giant/set-7-bw.jpg", "img/giant/cover-2.jpg"],
      "giant-env": ["img/video/g7.mp4", "img/giant/g7-env-closed.jpg", "img/giant/g7-env-open.jpg", "img/giant/g7.jpg"]
    },
    versionImgs: { "Signed Print": "img/giant/signed-back.jpg", "Postcard": "img/giant/postcard-back.jpg" },
    whole: ["img/giant/g1-sym.jpg", "img/giant/g2-sym.jpg", "img/giant/g3-sym.jpg", "img/giant/g4-sym.jpg", "img/giant/g5-sym.jpg", "img/giant/g6-hand.jpg"], // mirrored pairs: show both sides
    desc: "Seven titans so far, each carved and printed by hand. The full series will be nine faces, and I'm still carving the last two. Follow @ci278ci to see the new ones first.",
    specs: ["Hand-pulled linocut, printed one at a time by hand", "Each print varies slightly", "Plain cardstock (some photos show an earlier batch on speckled paper)", "About 4 × 4.5 in (10 × 11.5 cm)", "Mail it in an envelope to keep the print safe", "Envelope version: No.7 printed across a kraft envelope, with a second print hidden under the flap"],
    designImgs: { "No.1": "img/giant/g1.jpg", "No.2": "img/giant/g2.jpg", "No.3": "img/giant/g3.jpg", "No.4": "img/giant/g4.jpg", "No.5": "img/giant/g5.jpg", "No.6": "img/giant/g6.jpg", "No.7": "img/giant/g7.jpg" },
    designVideo: { "No.1": "img/video/g1.mp4", "No.2": "img/video/g2-v2.mp4", "No.3": "img/video/g3.mp4", "No.4": "img/video/g4.mp4", "No.5": "img/video/g5.mp4", "No.6": "img/video/g6.mp4", "No.7": "img/video/g7.mp4" },
    designGallery: { "No.1": ["img/giant/g1.jpg", "img/giant/g1-sym.jpg"], "No.2": ["img/giant/g2.jpg", "img/giant/g2-sym.jpg"], "No.3": ["img/giant/g3.jpg", "img/giant/g3-sym.jpg"], "No.4": ["img/giant/g4.jpg", "img/giant/g4-sym.jpg"], "No.5": ["img/giant/g5.jpg", "img/giant/g5-sym.jpg"], "No.6": ["img/giant/g6.jpg", "img/giant/g6-hand.jpg"], "No.7": ["img/giant/g7.jpg"] },
    variants: [{ label: "Single", sku: "giant-pc" }, { label: "All seven", sku: "giant-set" }, { label: "All nine", soon: "Titan Postcards, all nine" }],
    // Designs still being carved: shown greyed out next to the others.
    soonDesigns: ["No.8", "No.9"],
    // Third choice next to Signed Print / Postcard. Add more designs here when their envelopes are ready
    // (each needs its own item in catalog.json).
    envelope: { "No.7": "giant-env" }
  },
  {
    id: "ghost-shark", section: "linocut", title: "Ghost Shark Print", tag: "Print",
    cover: "img/ocean/cover.jpg", img: "img/ocean/fish-blue.jpg", alt: "Hand-printed long-nosed ghost shark, white lines on blue",
    variantImgs: { "fish-blue": ["img/ocean/fish-blue.jpg", "img/ocean/signed-back.jpg", "img/ocean/postcard-back.jpg"], "fish-silver": ["img/ocean/silver-front.jpg", "img/ocean/silver-signed.jpg"] },
    whole: ["img/ocean/fish-blue.jpg", "img/ocean/silver-front.jpg", "img/ocean/silver-signed.jpg", "img/ocean/signed-back.jpg", "img/ocean/postcard-back.jpg"],
    desc: "A long-nosed ghost shark from the deep sea, carved and printed by hand.",
    specs: ["Hand-pulled linocut, printed one at a time by hand", "Each print varies slightly", "Blue ink on off-white paper, or raised silver on black paper", "Blue: about 5.9 × 3.9 in (15 × 10 cm), signed print or postcard, same price", "Silver on black: about 5.5 × 3.4 in (14 × 8.6 cm), signed print only, printed after you order"],
    versionsTitle: "Blue comes in two versions, same price",
    versionImgs: { "Signed Print": "img/ocean/signed-back.jpg", "Postcard": "img/ocean/postcard-back.jpg" },
    variants: [{ label: "Blue", sku: "fish-blue" }, { label: "Silver on black", sku: "fish-silver", fixed: { version: "Signed Print" }, note: "Printed by hand after you order" }]
  },
  {
    id: "strange-lab", section: "linocut", title: "Strange Laboratory Series", tag: "Series of 3",
    cover: "img/slab/cover-1.jpg", shape: "2/3", img: "img/slab/1.jpg", alt: "Strange Laboratory linocut print of a figure in a gas mask and suit, wrapped in a long hose",
    gallery: ["img/slab/2.jpg", "img/slab/3.jpg"],
    whole: ["img/slab/1.jpg", "img/slab/2.jpg", "img/slab/3.jpg"],
    desc: "Notes from a laboratory that shouldn't exist. Three experiments so far, each one its own print. Pick the one you want.",
    specs: ["001 The Greatest Invention, black, image about 2.6 × 5.9 in (6.5 × 15 cm)", "002 The Neural Gentleman, black, image about 2.6 × 5.9 in (6.5 × 15 cm)", "003 The Brain in a Vat, blue, image about 3.9 × 5.9 in (10 × 15 cm)", "Hand-pulled linocut, printed one at a time by hand", "Each print varies slightly", "Price is for one print"],
    designImgs: { "001": "img/slab/1.jpg", "002": "img/slab/2.jpg", "003": "img/slab/3.jpg" },
    designVideo: { "001": "img/video/slab1.mp4", "002": "img/video/slab2.mp4", "003": "img/video/slab3.mp4" },
    designGallery: { "001": ["img/slab/1.jpg"], "002": ["img/slab/2.jpg"], "003": ["img/slab/3.jpg"] },
    variants: [{ label: "One print", sku: "lab-print" }]
  },
  {
    id: "triple-eye-girl", section: "linocut", title: "Triple Eye Girl Envelope", tag: "Envelope",
    cover: "img/self/brain.jpg", shape: "4/5", img: "img/self/brain.jpg", alt: "Kraft envelope printed with a three-eyed girl; the flap is lifted like the top of the head, showing a red brain",
    video: "img/video/self.mp4",
    gallery: ["img/self/closed.jpg", "img/self/lift.jpg"],
    whole: ["img/self/brain.jpg", "img/self/closed.jpg", "img/self/lift.jpg"],
    desc: "I made myself into a stamp. Lift the flap and my head opens up, with a red brain inside.",
    specs: ["Hand-carved and printed by me, one at a time", "Black portrait printed across the flap, hidden red print underneath", "Kraft envelope with my logo stamp", "Each one varies slightly"],
    variants: [{ label: "Envelope", sku: "self-env" }]
  },
  {
    id: "snake", section: "linocut", title: "Snake Postcard", tag: "Postcard",
    cover: "img/snake/cover.jpg", shape: "5/7", img: "img/snake/cover.jpg", alt: "Hand-printed snake postcard, white lines on black",
    video: "img/video/snake.mp4",
    gallery: ["img/snake/detail-1.jpg", "img/snake/detail-2.jpg", "img/snake/detail-3.jpg"],
    versionImgs: { "Signed Print": "img/snake/signed-back.jpg", "Postcard": "img/snake/postcard-back.jpg" },
    whole: ["img/snake/cover.jpg", "img/snake/detail-2.jpg", "img/snake/detail-3.jpg"], // shown uncropped
    desc: "A coiled snake carved in fine white lines on black. Printed by hand, one at a time.",
    specs: ["Hand-pulled linocut, printed one at a time by hand", "Each print varies slightly", "Plain cardstock (some photos show an earlier batch on speckled paper)", "About 4 × 6 in (10 × 15 cm), standard postcard size"],
    variants: [{ label: "Single", sku: "snake-pc" }]
  },
  {
    id: "gnome", section: "linocut", title: "Gnome Bookmark", tag: "Bookmark",
    img: "img/gnome/1.jpg", alt: "Three hand-printed gnome bookmarks in red, red and green, and green, with twine ties",
    video: "img/video/gnome.mp4",
    gallery: ["img/gnome/5.jpg", "img/gnome/6.jpg", "img/gnome/2.jpg", "img/gnome/3.jpg", "img/gnome/4.jpg", "img/gnome/7.jpg", "img/gnome/8.jpg", "img/gnome/red-2.jpg", "img/gnome/green.jpg", "img/gnome/red-green.jpg"],
    // Tapping an option jumps to its photo in the gallery (still swipeable).
    pickAt: { "Red": "img/gnome/red-2.jpg", "Green": "img/gnome/green.jpg", "Red & green": "img/gnome/red-green.jpg", "Set of three": "img/gnome/1.jpg" },
    whole: ["img/gnome/red-2.jpg", "img/gnome/green.jpg", "img/gnome/red-green.jpg"],
    desc: "A grumpy little gnome printed from two carved blocks, tied with twine.",
    specs: ["Hand-pulled two-block linocut, printed one at a time by hand", "Each print varies slightly", "Plain cardstock (some photos show an earlier batch on speckled paper)", "About 2 × 6 in (5 × 15 cm), twine tie", "Signed with name and logo stamp on the back"],
    variants: [
      { label: "Red", sku: "gnome-single", fixed: { color: "Red" } },
      { label: "Green", sku: "gnome-single", fixed: { color: "Green" } },
      { label: "Red & green", sku: "gnome-rg" },
      { label: "Set of three", sku: "gnome-set" }
    ]
  },
  {
    id: "three-faces", section: "linocut", title: "Three Faces Print", tag: "Print",
    cover: "img/triad/cover.jpg", shape: "7/9", img: "img/triad/cover.jpg", alt: "Hand-printed linocut of a three-faced horned figure",
    variantImgs: { "triad-black": ["img/triad/cover.jpg", "img/video/triad.mp4"], "triad-gold": ["img/triad/gold.jpg", "img/triad/gold-detail.jpg", "img/video/triad.mp4"] },
    whole: ["img/triad/cover.jpg", "img/triad/gold.jpg"],
    desc: "One body, three faces, two pairs of horns. Printed in black, or in raised metallic gold that changes as you tilt it.",
    specs: ["Hand-pulled linocut, printed one at a time by hand", "Each print varies slightly", "Gold version: embossing powder melted by hand, so the lines are raised and shiny", "Paper about 8.3 × 11.7 in (21 × 29.7 cm), A4 size"],
    variants: [{ label: "Black", sku: "triad-black" }, { label: "Raised gold", sku: "triad-gold" }]
  },
  {
    id: "get-home-safely", section: "linocut", title: "Everyone Deserves to Get Home Safely Poster", tag: "Poster",
    cover: "img/subway/cover.jpg", shape: "3/4", img: "img/subway/1.jpg", alt: "Linocut poster of a crowded subway car with the words Everyone deserves to get home safely",
    video: "img/video/subway.mp4",
    gallery: ["img/subway/detail.jpg"],
    whole: ["img/subway/1.jpg"],
    desc: "A crowded subway car, a girl carrying a Christmas tree home, and one simple wish.",
    specs: ["Hand-pulled linocut, printed one at a time by hand", "Each print varies slightly", "Black ink on white paper", "Paper about 8.3 × 11.7 in (21 × 29.7 cm), A4 size"],
    variants: [{ label: "Poster", sku: "subway-print" }]
  },
  {
    id: "half-alive", section: "others", title: "Half Alive", tag: "Ceramic",
    back: ["shop/index.html#others", "shop"],
    img: "img/pf/9a23ed7fa7.jpg", alt: "Ceramic head sculpture, half dead coral and half human face",
    gallery: ["img/pf/71d42f0e87.jpg", "img/pf/0556c00195.jpg", "img/pf/adae84a4ae.jpg", "img/pf/3167beeae7.jpg"],
    desc: "This ceramic project depicts a hybrid head\u2014half dead coral, half human face. The coral side is cracked and hollow, while the human side is realistic and expressive, full of life. This contrast serves as a visual metaphor for the environmental crisis we face. As coral reefs die, it's not just nature that suffers\u2014it\u2019s a reflection of our own vulnerability. Through this work, I hope to raise awareness about the urgency of protecting our oceans and the ecosystems that sustain us.",
    specs: ["Original ceramic sculpture, one of one", "Hand-built and glazed by me", "About 9.5 × 9.5 in, 12.5 in tall (24 × 24 × 32 cm)", "The opening on top holds flowers, so it also works as a vase", "Free insured shipping in the US, carefully packed, or pick up in New Jersey", "Not part of the sale"],
    variants: [{ label: "One of one", sku: "half-alive" }]
  }
];
const BLIND = [
  { sku: "bb-sticker", title: "Mystery Sticker", note: "Hand-printed sticker" },
  { sku: "bb-mini", title: "Mystery Mini Print", note: "Hand-printed mini print" }
];
const OPTION_LABEL = { version: "Version", design: "Design", color: "Color" };

/* ===== HELPERS ===== */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const money = n => "$" + (Number.isInteger(n) ? String(n) : n.toFixed(2));
const imgTag = (src, alt, cls = "") => src
  ? `<img src="${esc(ROOT + src)}" alt="${esc(alt)}" loading="lazy"${cls ? ` class="${cls}"` : ""}>`
  : `<div class="ph-box${cls ? " " + cls : ""}">Photo coming</div>`;

let CAT = null;
async function loadCatalog() {
  if (CAT) return CAT;
  const r = await fetch(ROOT + "assets/catalog.json", { cache: "no-cache" });
  CAT = await r.json();
  return CAT;
}
// Owner preview: add ?preview=sale to any page to see the sale look (display only;
// checkout still charges real prices). ?preview=off turns it off. Lasts for the browser tab.
const PREVIEW_SALE = (() => {
  try {
    const q = new URLSearchParams(location.search).get("preview");
    if (q === "sale") sessionStorage.setItem("sc_preview", "sale");
    if (q === "off") sessionStorage.removeItem("sc_preview");
    return sessionStorage.getItem("sc_preview") === "sale";
  } catch (_) { return false; }
})();
function saleState(now = new Date()) {
  if (!CAT?.sale) return "none";
  if (PREVIEW_SALE) return "on";
  const s = new Date(CAT.sale.start), e = new Date(CAT.sale.end);
  return now < s ? "before" : now <= e ? "on" : "after";
}
function unitPrice(sku) {
  const it = CAT.items[sku] || uniqueItem(sku);
  if (!it) return 0;
  if (!(it.sale && saleState() === "on")) return it.price;
  return it.salePrice ?? Math.round(it.price * (1 - CAT.sale.off) * 100) / 100;
}
function priceHTML(sku) {
  const it = CAT.items[sku] || uniqueItem(sku);
  if (!it) return "";
  const now = unitPrice(sku), base = it.compareAt || it.price;
  const save = Math.round((base - now) * 100) / 100;
  return `<span class="price">${now < base ? `<s>${money(base)}</s>` : ""}<span class="now">${money(now)}</span>${it.compareAt && save > 0 ? `<span class="save-tag">Save ${money(save)}</span>` : ""}</span>`;
}
function uniqueItem(sku) {
  for (const s of CAT?.etchings || []) for (const p of s.prints || []) if (p.sku === sku) return { name: `${s.title}, ${p.title || p.sku}`, price: p.price, sale: false, kind: "unique", img: p.img };
  return null;
}

/* ===== CART ===== */
function readCart() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (_) { return []; } }
function writeCart(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (_) {} renderCartCount(); renderDrawer(); }
const lineKey = (sku, opts) => sku + "|" + JSON.stringify(opts || {});
function addToCart(sku, opts = {}, qty = 1) {
  track("cart");
  const c = readCart(), key = lineKey(sku, opts);
  const kind = (CAT.items[sku] || uniqueItem(sku))?.kind;
  const ex = c.find(l => lineKey(l.sku, l.opts) === key);
  if (ex) ex.qty = kind === "unique" ? 1 : Math.min(10, ex.qty + qty);
  else c.push({ sku, opts, qty: kind === "unique" ? 1 : qty });
  writeCart(c);
  toast("Added to cart");
}
function setQty(i, q) { const c = readCart(); if (!c[i]) return; if (q <= 0) c.splice(i, 1); else c[i].qty = Math.min(10, q); writeCart(c); }
function blindTotals(cart) {
  const n = cart.filter(l => CAT.items[l.sku]?.kind === "blind").reduce((a, l) => a + l.qty, 0);
  const b = CAT.blindBox, bundles = Math.floor(n / b.bundleSize), rest = n % b.bundleSize;
  return { n, total: bundles * b.bundlePrice + rest * b.each, full: n * b.each };
}
// Where the visitor is: the country they picked, else the one the checkout server sees, else US.
// "us" free · "intl" flat price · "etsy" sold through Etsy (UK, EU; only once etsyUrl is filled in) · "no" can't ship yet:
// those visitors can leave their email, saved as "Ship to: <country>". Lists are in catalog.json.
const SHIP_KEY = "sc_ship_to";
let GEO = "";
const isCountry = c => /^[A-Z]{2}$/.test(c || "") && !["XX", "T1"].includes(c);
async function loadGeo() {
  // Owner preview: add ?country=GB to any page to see it as a visitor from that country.
  const q = (new URLSearchParams(location.search).get("country") || "").toUpperCase();
  try {
    if (isCountry(q)) { localStorage.removeItem(SHIP_KEY); sessionStorage.setItem("sc_geo", q); }
    GEO = sessionStorage.getItem("sc_geo") || "";
  } catch (_) { if (isCountry(q)) GEO = q; }
  if (GEO || !CHECKOUT_URL) return;
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 1500);
  try {
    const d = await (await fetch(CHECKOUT_URL.replace(/\/$/, "") + "/geo", { signal: ctl.signal })).json();
    if (isCountry(d.country)) { GEO = d.country; sessionStorage.setItem("sc_geo", GEO); }
  } catch (_) {}
  clearTimeout(t);
}
function shipTo() {
  let c = ""; try { c = localStorage.getItem(SHIP_KEY) || ""; } catch (_) {}
  return c || GEO || "US";
}
function shipKind(c = shipTo()) {
  const n = CAT?.shipping?.intl;
  return c === "US" ? "us" : n?.countries.includes(c) ? "intl" : n?.etsyUrl && n.etsy?.includes(c) ? "etsy" : "no";
}
const REGION = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = c => { try { return c === "ZZ" ? "Another country" : c === "HK" ? "Hong Kong" : REGION.of(c); } catch (_) { return c; } };
// Name inside a sentence: "the UK", "the Netherlands", "your country".
const inCountry = c => ({ US: "the US", GB: "the UK", ZZ: "your country" })[c] || (["NL", "PH", "AE", "DO", "BS", "MV"].includes(c) ? "the " : "") + countryName(c);
function canBuy(sku) { const k = shipKind(); return k === "us" || (k === "intl" && !(CAT.items[sku] || uniqueItem(sku))?.usOnly); }
const buyBtn = (sku, attr, cls = "btn") => canBuy(sku)
  ? `<button class="${cls}" type="button" ${attr}>Add to cart</button>`
  : `<button class="${cls}" type="button" disabled>Not available in ${esc(inCountry(shipTo()))}</button>`;
function shipOptions() {
  const cur = shipTo(), n = CAT.shipping?.intl || {}, by = l => (l || []).map(c => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1]));
  const opt = ([c, t]) => `<option value="${c}"${c === cur ? " selected" : ""}>${esc(t)}</option>`;
  const soon = n.etsyUrl ? [] : n.etsy || [], other = by([...new Set([...soon, ...(shipKind() === "no" && cur !== "ZZ" ? [cur] : [])])]);
  return opt(["US", "United States"]) + `<optgroup label="Ships internationally">${by(n.countries).map(opt).join("")}</optgroup>
    ${n.etsyUrl ? `<optgroup label="Through Etsy">${by(n.etsy).map(opt).join("")}</optgroup>` : ""}
    <optgroup label="Not available yet">${[...other, ["ZZ", "Another country"]].map(opt).join("")}</optgroup>`;
}
function shipSelect() { return `<label class="ship-to"><span>Ship to</span><select id="ship-to">${shipOptions()}</select></label>`; }
// One line that says whether, and for how much, things ship to the visitor. sku = say it for that item.
function placeText(sku) {
  const c = shipTo(), k = shipKind(), n = CAT.shipping?.intl || {}, it = sku && (CAT.items[sku] || uniqueItem(sku)), at = esc(inCountry(c));
  if (k === "us") return "<b>Free US shipping</b>";
  if (it?.usOnly) return `<b>US only.</b> I can't ship this piece to ${at}.`;
  if (k === "intl") return `<b>Ships to ${at}</b> · ${money(n.flat)} shipping per order`;
  if (k === "etsy") {
    if (it?.noEtsy) return `<b>Not available in ${at} yet.</b>`;
    return `<b>Shopping from ${at}?</b> Order from my <a href="${esc(n.etsyUrl)}" target="_blank" rel="noopener">Etsy shop →</a>`;
  }
  return `<b>Sorry, I can't ship to ${at} yet.</b>`;
}
// "Tell me when you ship here": email + country (typed in when it is "Another country").
const WAIT_KEY = "sc_ship_wait";
function shipWait() {
  if (shipKind() !== "no" || !CHECKOUT_URL) return "";
  const c = shipTo(); let done = ""; try { done = localStorage.getItem(WAIT_KEY) || ""; } catch (_) {}
  if (c !== "ZZ" && done.split(",").includes(c)) return `<p class="wait-done"><b>You're on the list!</b> I'll email you when I can ship to ${esc(inCountry(c))}.</p>`;
  return `<div class="ship-wait"><p>Leave your email and I'll tell you when I can. I'll only use it for this.</p>
    <form class="notify" data-notify><input type="email" required placeholder="you@email.com" aria-label="Your email" autocomplete="email">${c === "ZZ" ? `<input type="text" name="country" required maxlength="50" placeholder="Your country" aria-label="Your country" autocomplete="country-name">` : ""}<button class="btn small" type="submit">Tell me</button></form>
    <p class="hint" data-notify-msg></p></div>`;
}
function wireShipWait(root) {
  if (!root.querySelector(".ship-wait")) return;
  const c = shipTo();
  wireNotify(root.querySelector(".ship-wait"), f => "Ship to: " + (c === "ZZ" ? f.querySelector("[name=country]").value.trim() : countryName(c)),
    "I'll email you when I can ship there.", () => {
      root.querySelector(".ship-wait p").remove();
      try { localStorage.setItem(WAIT_KEY, [...new Set([...(localStorage.getItem(WAIT_KEY) || "").split(","), c])].filter(Boolean).join(",")); } catch (_) {}
    });
}
function renderPlace() {
  document.querySelectorAll("[data-place]").forEach(el => {
    el.className = "place " + shipKind();
    el.innerHTML = `<span>${placeText(el.dataset.place)}</span><label>Change country<select aria-label="Change country">${shipOptions()}</select></label>${shipWait()}`;
    wireShipWait(el);
    el.querySelector("select").addEventListener("change", e => setPlace(e.target.value));
  });
  const list = $("#ship-list");
  if (list) list.textContent = CAT.shipping.intl.countries.map(countryName).sort((a, b) => a.localeCompare(b)).join(", ");
}
function setPlace(c) {
  try { localStorage.setItem(SHIP_KEY, c); } catch (_) { GEO = c; }
  if (PAGE === "shop") renderShop();
  if (PAGE === "etchings") renderEtchings();
  if (PAGE === "custom") renderRecarves();
  if (PAGE === "product") renderProduct();
  renderPlace(); renderDrawer();
}
function cartTotals(cart = readCart()) {
  let sub = 0, full = 0;
  for (const l of cart) {
    const it = CAT.items[l.sku] || uniqueItem(l.sku);
    if (!it || it.kind === "blind") continue;
    sub += unitPrice(l.sku) * l.qty; full += (it.compareAt || it.price) * l.qty;
  }
  // Blind box deal is shown inside its own block, not in "You save".
  const bb = blindTotals(cart);
  sub += bb.total; full += bb.total;
  sub = Math.round(sub * 100) / 100;
  const sh = CAT.shipping || { freeOver: 0, flat: 0 };
  const boxed = cart.some(l => CAT.items[l.sku]?.box);
  const kind = shipKind(), intl = kind === "intl", away = kind === "etsy" || kind === "no";
  const ship = away ? 0 : intl ? (sub > 0 ? sh.intl.flat : 0) : sub > 0 && sub < sh.freeOver ? (boxed && sh.box ? sh.box : sh.flat) : 0;
  // Items that can't go to the chosen country (the sculpture is US only). Blind boxes only go out with something else.
  const blocked = intl ? cart.map(l => CAT.items[l.sku]).filter(it => it?.usOnly).map(it => it.name) : [];
  const onlyBlind = cart.length > 0 && cart.every(l => CAT.items[l.sku]?.kind === "blind");
  return { sub, ship, intl, away, blocked, onlyBlind, toFree: Math.round((sh.freeOver - sub) * 100) / 100, save: Math.round((full - sub) * 100) / 100, bb };
}

// "Nov 14" from an ISO date in catalog.json, in New York time.
function saleDay(iso) { return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/New_York" }); }

/* ===== CHROME: banner, header, footer, drawer ===== */
function buildChrome() {
  const links = [["index.html", "Portfolio", ["portfolio"]], ["shop/index.html", "Shop", ["shop", "etchings"]], ["custom/index.html", "Custom", ["custom"]], ["about/index.html", "About", ["about"]]];
  const nav = links.map(([href, label, pages]) => `<a href="${ROOT}${href}"${pages.includes(PAGE) ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  document.body.insertAdjacentHTML("afterbegin", `
    <div class="banner" id="banner" hidden><div class="wrap"><b id="banner-title"></b><span id="banner-time"></span></div></div>
    <header class="site"><div class="wrap bar">
      <a class="logo" href="${ROOT}index.html"><img src="${ROOT}img/logo.png" alt="Sihao Chen" width="630" height="200"></a>
      <nav class="nav" aria-label="Main">${nav}</nav>
      <button class="cart-btn" id="cart-open" type="button" aria-label="Open cart">Cart <span class="count" id="cart-count">0</span></button>
    </div></header>`);
  document.body.insertAdjacentHTML("beforeend", `
    <footer class="site"><div class="wrap"><span>© 2026 Sihao Chen · Hand-carved in the USA</span><span><a href="${ROOT}shop/index.html#faq">Shipping &amp; Returns</a> · <a href="${IG}" target="_blank" rel="noopener">@ci278ci</a> · ${EMAIL}</span></div></footer>
    <div class="scrim" id="scrim" hidden></div>
    <aside class="drawer" id="drawer" hidden aria-label="Cart">
      <header><h2>Your cart</h2><button class="x" id="cart-close" type="button" aria-label="Close cart">×</button></header>
      <div class="body" id="cart-body"></div>
      <footer id="cart-foot"></footer>
    </aside>`);
  $("#cart-open").addEventListener("click", openDrawer);
  $("#cart-close").addEventListener("click", closeDrawer);
  $("#scrim").addEventListener("click", closeDrawer);
  // Tapping a product link in the cart (e.g. an add-on) closes the cart and shows that page right away.
  $("#drawer").addEventListener("click", e => {
    const a = e.target.closest("a[href]"); if (!a || a.target === "_blank") return;
    closeDrawer();
    if (a.href === location.href) { e.preventDefault(); scrollTo(0, 0); }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });
}
function openDrawer() { renderDrawer(); $("#drawer").hidden = false; $("#scrim").hidden = false; }
function closeDrawer() { $("#drawer").hidden = true; $("#scrim").hidden = true; }
function renderCartCount() { const n = readCart().reduce((a, l) => a + l.qty, 0); const el = $("#cart-count"); if (el) el.textContent = n; }

function lineImg(sku, opts) {
  const s = SHOP.find(p => p.variants.some(v => v.sku === sku) || Object.values(p.envelope || {}).includes(sku));
  if (s && opts?.design && s.designImgs?.[opts.design]) return s.designImgs[opts.design];
  if (s) return s.variantImgs?.[sku]?.find(i => !i.endsWith(".mp4")) || s.cover || s.img;
  const r = RECARVES.find(x => x.sku === sku);
  if (r) return r.imgs[0];
  if (sku === "bb-sticker" || sku === "bb-mini") return "img/blind-box.jpg";
  return uniqueItem(sku)?.img || "";
}
// Small extras that help reach free shipping: one-tap blind box, links for items with options.
function addOns(cart) {
  const have = new Set(cart.map(l => l.sku));
  const picks = [
    { sku: "bb-mini", label: "Mystery Mini Print", add: true },
    { sku: "giant-pc", label: "Titan Postcard", href: "product/index.html#giant" },
    { sku: "gnome-single", label: "Gnome Bookmark", href: "product/index.html#gnome" },
    { sku: "snake-pc", label: "Snake Postcard", href: "product/index.html#snake" }
  ].filter(x => CAT.items[x.sku] && !have.has(x.sku)).slice(0, 3);
  if (!picks.length) return "";
  return `<div class="addons"><span class="label">Popular add-ons</span><div class="chips">${picks.map(x => x.add
    ? `<button type="button" class="chip" data-add-blind="${x.sku}">${esc(x.label)} <span class="p">${money(unitPrice(x.sku))}</span> +</button>`
    : `<a class="chip" style="text-decoration:none" href="${ROOT + x.href}">${esc(x.label)} <span class="p">${money(unitPrice(x.sku))}</span> →</a>`).join("")}</div></div>`;
}
function renderDrawer() {
  const body = $("#cart-body"), foot = $("#cart-foot");
  if (!body || !CAT) return;
  const cart = readCart();
  const qtyCtl = (i, q) => `<span class="qty" style="border-width:1px;margin-top:4px"><button type="button" data-q="${i}" data-d="-1" aria-label="Less">−</button><output>${q}</output><button type="button" data-q="${i}" data-d="1" aria-label="More">+</button></span>`;
  const lines = cart.map((l, i) => {
    const it = CAT.items[l.sku] || uniqueItem(l.sku);
    if (!it || it.kind === "blind") return "";
    const opts = Object.entries(l.opts || {}).map(([k, v]) => `${OPTION_LABEL[k] || k}: ${v}`).join(" · ");
    return `<div class="line">
      ${imgTag(lineImg(l.sku, l.opts), it.name)}
      <div><b>${esc(it.name)}</b>${opts ? `<small>${esc(opts)}</small>` : ""}${it.kind === "custom" ? "<small>Made to order · 1–2 weeks</small>" : ""}
        <small>${it.kind === "unique" ? "One of one" : qtyCtl(i, l.qty)}
        <button class="rm" type="button" data-rm="${i}">Remove</button></small></div>
      <div class="amt">${money(Math.round(unitPrice(l.sku) * l.qty * 100) / 100)}</div>
    </div>`;
  }).join("");
  const bb = blindTotals(cart);
  const blindRows = cart.map((l, i) => CAT.items[l.sku]?.kind === "blind"
    ? `<small><b>${esc(BLIND.find(b => b.sku === l.sku)?.title || l.sku)}</b> ${qtyCtl(i, l.qty)} <button class="rm" type="button" data-rm="${i}">Remove</button></small>` : "").join("");
  const bs = CAT.blindBox.bundleSize, left = bs - (bb.n % bs);
  const blindLine = bb.n ? `<div class="line">
      ${imgTag("img/blind-box.jpg", "Blind box")}
      <div><b>Blind box · ${bb.n} ${bb.n === 1 ? "item" : "items"}</b>${blindRows}
        <small>${bb.n >= bs && left === bs ? `${bs} for $${CAT.blindBox.bundlePrice} applied` : `Add ${left} more to get ${bs} for $${CAT.blindBox.bundlePrice}`}</small></div>
      <div class="amt">${money(bb.total)}</div>
    </div>` : "";
  const addon = `<div class="addon">
    <h3>Add a little surprise</h3>
    <p>Handmade blind box: $${CAT.blindBox.each} each, any ${CAT.blindBox.bundleSize} for $${CAT.blindBox.bundlePrice}. Mix stickers and mini prints.</p>
    ${BLIND.map(b => `<div class="row"><span><b>${esc(b.title)}</b> <small class="muted">${esc(b.note)}</small></span><button class="btn small ghost" type="button" data-add-blind="${b.sku}">+ Add</button></div>`).join("")}
  </div>`;
  body.innerHTML = (cart.length ? lines + blindLine : `<p class="empty">Your cart is empty.</p>`) + addon;
  const t = cartTotals(cart);
  const ready = !!CHECKOUT_URL;
  foot.innerHTML = cart.length ? `
    ${t.save > 0 ? `<div class="sum save"><span>You save</span><span>−${money(t.save)}</span></div>` : ""}
    ${shipSelect()}
    <div class="sum"><span>Shipping</span><span>${t.away ? "Not available" : t.ship ? money(t.ship) : "Free"}</span></div>
    ${t.away ? `<p class="ship-note">${placeText(cart.every(l => CAT.items[l.sku]?.noEtsy) ? cart[0].sku : "")}</p>${shipWait()}` : t.intl ? `<p class="ship-note">Your country may charge import duty or tax on delivery. That part is paid by you.</p>` : ""}
    ${t.onlyBlind && !t.away ? `<p class="hint" style="margin:0">Blind boxes ship together with another item. Add any print or stamp to check out.</p>` : ""}
    ${t.blocked.length ? `<p class="hint" style="margin:0">I can't ship this to your country yet: ${esc(t.blocked.join(", "))}. Please remove it to check out.</p>` : ""}
    ${t.ship && !t.intl ? `<p class="hint" style="margin:0">Add ${money(t.toFree)} more for free US shipping</p>${addOns(cart)}` : ""}
    <div class="sum total"><span>Total</span><span>${money(t.sub + t.ship)}</span></div>
    <button class="btn" id="checkout" type="button"${ready && !t.blocked.length && !t.away && !t.onlyBlind ? "" : " disabled"}>${ready ? "Checkout" : "Checkout opens soon"}</button>
    <p class="hint" id="checkout-msg"></p>` : "";
  body.querySelectorAll("[data-q]").forEach(b => b.addEventListener("click", () => { const i = +b.dataset.q; setQty(i, readCart()[i].qty + +b.dataset.d); }));
  body.querySelectorAll("[data-rm]").forEach(b => b.addEventListener("click", () => setQty(+b.dataset.rm, 0)));
  [body, foot].forEach(el => el.querySelectorAll("[data-add-blind]").forEach(b => b.addEventListener("click", () => addToCart(b.dataset.addBlind))));
  $("#checkout")?.addEventListener("click", checkout);
  wireShipWait(foot);
  $("#ship-to")?.addEventListener("change", e => setPlace(e.target.value));
}
async function checkout() {
  const btn = $("#checkout"), msg = $("#checkout-msg");
  btn.disabled = true; btn.textContent = "Opening checkout…"; msg.textContent = "";
  track("checkout");
  try {
    const r = await fetch(CHECKOUT_URL.replace(/\/$/, "") + "/checkout", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: readCart(), country: shipTo(), returnUrl: location.origin + location.pathname })
    });
    const d = await r.json();
    if (!r.ok || !d.url) throw new Error(d.error || "Checkout could not start.");
    location.href = d.url;
  } catch (e) {
    msg.textContent = e.message + " Please try again, or DM @ci278ci.";
    btn.disabled = false; btn.textContent = "Checkout";
  }
}
let toastTimer;
function toast(t) {
  let el = $("#toast");
  if (!el) { document.body.insertAdjacentHTML("beforeend", `<div class="toast" id="toast" role="status"></div>`); el = $("#toast"); }
  el.textContent = t; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => el.hidden = true, 1800);
}

/* ===== SALE BANNER ===== */
// Confetti: bursts when the countdown reaches 0 while the page is open (then reloads to show sale prices),
// and once per browser on the first visit during the sale.
function confetti(ms = 4500) {
  const c = document.createElement("canvas"), x = c.getContext("2d"), W = innerWidth, H = innerHeight, dpr = devicePixelRatio || 1;
  c.width = W * dpr; c.height = H * dpr; x.scale(dpr, dpr);
  c.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999";
  document.body.appendChild(c);
  const cols = ["#E8402F", "#F3C623", "#2A9D8F", "#F28CB1", "#3D5AFE", "#ffffff"];
  const ps = Array.from({ length: 160 }, (_, i) => ({ x: i % 2 ? W * .1 : W * .9, y: H * .9, vx: (i % 2 ? 1 : -1) * (2 + Math.random() * 7), vy: -(9 + Math.random() * 9),
    r: Math.random() * 6, w: 6 + Math.random() * 6, h: 4 + Math.random() * 6, c: cols[i % cols.length], s: (Math.random() - .5) * .3 }));
  const t0 = performance.now();
  (function f(t) {
    x.clearRect(0, 0, W, H);
    ps.forEach(p => { p.vy += .28; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.s;
      x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); x.restore(); });
    if (t - t0 < ms) requestAnimationFrame(f); else c.remove();
  })(t0);
}
let bannerWas = null;
function tickBanner() {
  const st = saleState(), b = $("#banner");
  if (bannerWas === "before" && st === "on") {
    try { localStorage.setItem("sc_confetti", "1"); } catch (_) {}
    confetti(); setTimeout(() => location.reload(), 4600);
  } else if (bannerWas === null && st === "on") {
    let seen = true; try { seen = !!localStorage.getItem("sc_confetti"); localStorage.setItem("sc_confetti", "1"); } catch (_) {}
    if (!seen) setTimeout(() => confetti(), 400);
  }
  bannerWas = st;
  if (!b) return false;
  if (st === "none" || st === "after") { b.hidden = true; return false; }
  b.hidden = false;
  const target = new Date(st === "before" ? CAT.sale.start : CAT.sale.end);
  let s = Math.max(0, Math.floor((target - new Date()) / 1000));
  const d = Math.floor(s / 86400); s %= 86400; const h = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60;
  const t = `${d}d ${String(h).padStart(2, "0")}h ${String(m).padStart(2, "0")}m ${String(s).padStart(2, "0")}s`;
  $("#banner-title").textContent = `${CAT.sale.label} · ${Math.round(CAT.sale.off * 100)}% off selected items`;
  $("#banner-time").textContent = (st === "before" ? `Starts ${saleDay(CAT.sale.start)} · in ${t}` : `Ends ${saleDay(CAT.sale.end)} · ${t} left`) + (PREVIEW_SALE ? " · PREVIEW" : "");
  return true;
}

/* ===== SHOP PAGE ===== */
function renderShop() {
  renderOriginals();
  const host = $("#products-linocut");
  if (host) wall(host, [...SHOP.filter(p => p.section === "linocut").map(p => [productTile(p)]), [customTile()]]);
  renderBlindStrip();
  renderEtchBlocks();
}
// Tiles of different heights without gaps, in reading order: left to right, 2 columns on phones, 4 on desktop.
const WIDE = matchMedia("(min-width: 760px)");
function wall(host, tiles) {
  const draw = () => {
    const cols = Array.from({ length: WIDE.matches ? 4 : 2 }, () => ({ html: "" }));
    tiles.forEach(([html], i) => { cols[i % cols.length].html += html; });
    host.classList.add("wall-cols");
    host.innerHTML = cols.map(c => `<div class="col">${c.html}</div>`).join("");
  };
  draw(); WIDE.onchange = draw;
}
// `cover` = photo made for the grid (falls back to img); `shape` = width/height of its tile (square if missing).
// Small tile for the 2-column grid: photo, name, price. Taps open the product page.
function tilePrice(p) {
  p = { ...p, variants: p.variants.filter(v => !v.soon) };
  if (p.variants.every(v => shipFor(v.sku) && !shipFor(v.sku).open)) return `<span class="sold-tag">Sold out</span>`;
  if (p.variants.length === 1) return priceHTML(p.variants[0].sku);
  const min = Math.min(...p.variants.map(v => unitPrice(v.sku)));
  return `<span class="price"><span class="from">from</span><span class="now">${money(min)}</span></span>`;
}
function productTile(p) {
  return `<a class="pcard" href="${ROOT}product/index.html#${esc(p.id)}">
    <div class="pimg"${p.shape ? ` style="aspect-ratio:${p.shape}"` : ""}>${imgTag(p.cover || p.img, p.alt, !p.cover && p.whole?.includes(p.img) ? "whole" : "")}<span class="tag">${esc(p.tag)}</span></div>
    <b>${esc(p.title)}</b>${tilePrice(p)}</a>`;
}
// Extra tile after the products: leads to the Custom page.
function customTile() {
  return `<a class="pcard" href="${ROOT}custom/index.html">
    <div class="pimg"><img src="${ROOT}img/custom-cover-2.jpg" alt="Custom hand-carved stamps" loading="lazy"><span class="tag">Custom</span></div>
    <b>Custom stamp / Re-carve a design</b><span class="price"><span class="from">from</span><span class="now">$40</span></span></a>`;
}
function renderEtchBlocks() {
  const host = $("#etch-blocks"); if (!host) return;
  host.innerHTML = CAT.etchings.map(x => `<a class="erow" href="${ROOT}etchings/index.html#${esc(x.id)}">
    <div class="eimg">${imgTag(x.cover || x.prints?.[0]?.img || "", x.title)}</div>
    <div class="etxt"><span class="label">Etching · edition of ${x.edition}</span><b>${esc(x.title)}</b>${etchFrom(x)}<span class="more">See prints →</span></div></a>`).join("");
}
function etchFrom(x) {
  const prices = x.prints.filter(p => p.price && !p.sold && !SOLD.has(p.sku)).map(p => p.price);
  return prices.length ? `<span class="price"><span class="from">from</span><span class="now">${money(Math.min(...prices))}</span></span>` : `<span class="muted" style="font-size:13px">Price coming soon</span>`;
}

/* ===== PRODUCT PAGE ===== */
function renderProduct() {
  const host = $("#product"); if (!host) return;
  const p = findProduct(location.hash.slice(1));
  if (!p) { host.innerHTML = `<p class="empty">This product could not be found. <a href="${ROOT}shop/index.html">Back to shop</a></p>`; return; }
  document.title = `${p.title} · Sihao Chen`;
  const hasVersion = p.variants.some(v => CAT.items[v.sku]?.options?.version);
  const VI = p.versionImgs || VERSION_IMGS;
  host.innerHTML = `<a class="back" href="${ROOT}${p.back ? p.back[0] : "shop/index.html"}">← Back to ${p.back ? p.back[1] : "shop"}</a>
    <div class="pd card">
      <div class="pd-media">
        <div class="ph pd-main" data-photo></div>
      </div>
      <div class="pd-info">
        <p class="label">${esc(p.tag)}</p>
        <h1>${esc(p.title)}</h1>
        <p class="hm-badge">100% handmade</p>
        <div data-place="${esc(p.variants[0].sku)}"></div>
        <div class="foot" data-foot></div>
        ${p.desc ? `<p class="desc">${esc(p.desc)}</p>` : ""}
        <ul class="specs">${p.specs.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
        <p class="note-line">Sent within 1 week</p>
      </div>
    </div>
    ${hasVersion ? `<div class="pd-versions">
      <h2 class="sub">${p.versionsTitle || (p.envelope ? "Three versions" : "Two versions, same price")}</h2>
      <div class="versions">
        <div class="version">${VI["Signed Print"] ? `<img src="${esc(ROOT + VI["Signed Print"])}" alt="Back of a signed print with logo stamp, name and date" loading="lazy">` : `<div class="ph-box">Photo coming</div>`}
          <div><h3>Signed Print</h3><p>Back signed with my name, date and logo stamp. Packed in a clear sleeve. Limited stock.</p></div></div>
        <div class="version">${VI["Postcard"] ? `<img src="${esc(ROOT + VI["Postcard"])}" alt="Hand-printed postcard back" loading="lazy">` : `<div class="ph-box">Photo coming<br>postcard back</div>`}
          <div><h3>Postcard</h3><p>Hand-printed postcard back, ready to write on and mail. Signed in pencil on the front.</p></div></div>
        ${p.envelope ? Object.entries(p.envelope).map(([d, sku]) => `<div class="version"><img src="${esc(ROOT + p.variantImgs[sku].find(i => !i.endsWith(".mp4")))}" alt="Titan face printed across a kraft envelope" loading="lazy">
          <div><h3>Envelope · ${esc(d)}</h3><p>Printed by hand across a kraft envelope. Lift the flap and there's another print hiding inside. ${esc(d)} only for now, more are on the way.</p></div></div>`).join("") : ""}
      </div></div>` : ""}
    <div class="pd-more"><h2 class="sub">You may also like</h2>
      <div class="tiles" data-more></div></div>`;
  wall(host.querySelector("[data-more]"), SHOP.filter(x => x.id !== p.id && x.section === "linocut").slice(0, 4).map(x => [productTile(x)]));
  setupCard(p, host.querySelector("[data-foot]"), host.querySelector("[data-photo]"));
  renderPlace();
}
// Waitlist form shown when stamps are paused: saves the email with the checkout server.
function wireNotify(root, product, done = "I'll email you when they're back.", saved) {
  const f = root.querySelector("[data-notify]"), msg = root.querySelector("[data-notify-msg]");
  f.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = f.querySelector("button"); btn.disabled = true; msg.textContent = "";
    try {
      const r = await fetch(CHECKOUT_URL.replace(/\/$/, "") + "/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: f.querySelector("input").value, product: typeof product === "function" ? product(f) : product }) });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "");
      saved?.();
      f.outerHTML = `<p class="stock-left"><b>You're on the list!</b> ${esc(done)}</p>`;
    } catch (err) { msg.textContent = err.message || "Something went wrong. Please DM @ci278ci."; btn.disabled = false; }
  });
}
function setupCard(p, foot, photoEl) {
  const state = { v: 0, opts: {}, qty: 1, last: "" };
  const photo = photoEl || foot.closest(".card").querySelector("[data-photo]");
  const VI = p.versionImgs || VERSION_IMGS;
  let shown = null;
  // Photos follow the last thing picked: a version shows its back, a design shows that design.
  function showPhoto() {
    const ver = state.opts.version, des = state.opts.design;
    const cur = p.variants[state.v];
    const env = state.env && p.envelope?.[des];
    let set = (env && p.variantImgs[env]) || p.variantImgs?.[cur.sku] || [p.img, ...(p.gallery || [])].filter(Boolean), tag = p.tag;
    if (env) tag = "Envelope";
    else if (state.last === "version" && ver && VI[ver]) { set = [VI[ver]]; tag = ver; }
    else if (des && p.designGallery?.[des] && CAT.items[cur.sku]?.options?.design && state.last !== "variant") { set = p.designGallery[des]; tag = des; }
    // Reveal video goes first (the chosen design's own clip when there is one). Not on the kit photos.
    const vid = env || state.last === "version" ? null : (des && set === p.designGallery?.[des] ? p.designVideo?.[des] : p.video);
    if (vid && !(p.variantImgs?.[cur.sku] && (cur.sku.endsWith("kit") || /kit/i.test(cur.label || "")))) set = [vid, ...set];
    // Tapping an option (e.g. Red) jumps to its photo; found after the video is added so the position is right.
    const at = state.jump && p.pickAt?.[cur.label] ? Math.max(0, set.indexOf(p.pickAt[cur.label])) : -1;
    const back = state.jump && at < 0; // tapping Single, All seven… always starts at the first photo again
    state.jump = false;
    const key = set.join("|") + tag;
    if (key !== shown) {
      shown = key;
      photo.innerHTML = (set.length ? carousel(set, p.title, p.whole) : `<div class="ph-box">Photo coming</div>`) + `<span class="tag">${esc(tag)}</span>`;
      wireCarousels(photo);
    }
    if (at >= 0 || back) { const t = photo.querySelector(".car-track"); if (t) t.scrollLeft = Math.max(0, at) * t.clientWidth; }
  }
  const variantChips = () => p.variants.length < 2 ? "" : `<div class="pick"><span>Choose</span><div class="chips">${p.variants.map((x, i) =>
    `<button type="button" class="chip" data-v="${i}" aria-pressed="${i === state.v}">${esc(x.label)}<span class="p">${x.soon ? "Coming soon" : money(unitPrice(x.sku))}</span></button>`).join("")}</div></div>`;
  function wireVariants() {
    foot.querySelectorAll("[data-v]").forEach(b => b.addEventListener("click", () => { state.v = +b.dataset.v; state.env = false; state.last = "variant"; state.jump = true; draw(); }));
  }
  // Not for sale yet: leave an email instead of adding to cart.
  function drawSoon(v) {
    foot.innerHTML = variantChips() + `<p class="stock-left"><b>Coming soon</b> · No.8 and No.9 are being carved</p>
      <p class="muted" style="margin:0">Want the full series of nine? Leave your email and I'll tell you the day the complete set is out.</p>
      <form class="notify" data-notify><input type="email" required placeholder="you@email.com" aria-label="Your email" autocomplete="email"><button class="btn" type="submit">Notify me</button></form>
      <p class="hint" data-notify-msg></p>`;
    wireVariants();
    wireNotify(foot, v.soon, "I'll email you when all nine are out.");
  }
  function draw() {
    showPhoto();
    const pv = p.variants[state.v];
    if (pv.soon) return drawSoon(pv);
    // "Envelope" is a choice next to the versions, but it is its own item with its own price.
    const env = state.env && p.envelope?.[state.opts.design];
    const v = env && CAT.items[pv.sku].options?.design ? { ...pv, sku: env } : pv, base = CAT.items[pv.sku];
    const it = env && v !== pv ? { ...CAT.items[env], options: base.options } : base;
    const optKeys = Object.keys(it.options || {}).filter(k => !(v.fixed && k in v.fixed));
    let html = "";
    html += variantChips();
    // Only one version exists: show it as already picked.
    if (v.fixed?.version) html += `<div class="pick"><span>${OPTION_LABEL.version || "Version"}: <b>${esc(v.fixed.version)}</b></span><div class="chips"><span class="chip" aria-pressed="true">${esc(v.fixed.version)}</span></div></div>`;
    if (v.note) html += `<p class="stock-left">${v.note}</p>`;
    for (const k of optKeys) {
      const vals = it.options[k];
      if (k === "design") {
        html += `<div class="pick"><span>${OPTION_LABEL[k]}: <b>${esc(state.opts[k] || "pick one")}</b></span><div class="thumbs">${vals.map(val =>
          `<button type="button" class="thumb" data-o="${k}" data-val="${esc(val)}" aria-pressed="${state.opts[k] === val}">${p.designImgs?.[val] ? `<img src="${esc(ROOT + p.designImgs[val])}" alt="${esc(val)}">` : `<div class="ph-box">${esc(val)}</div>`}<small>${esc(val)}</small></button>`).join("")}${(p.soonDesigns || []).map(d => `<div class="thumb soon"><div class="ph-box">Coming soon</div><small>${esc(d)}</small></div>`).join("")}</div></div>`;
      } else {
        const envs = k === "version" && base.options.design ? Object.keys(p.envelope || {}) : [];
        html += `<div class="pick"><span>${OPTION_LABEL[k] || k}: <b>${esc((envs.length && v !== pv ? "Envelope" : state.opts[k]) || "pick one")}</b></span><div class="chips">${vals.map(val =>
          `<button type="button" class="chip" data-o="${k}" data-val="${esc(val)}" aria-pressed="${state.opts[k] === val}">${esc(val)}</button>`).join("")}${envs.map(d =>
          `<button type="button" class="chip" data-env="${esc(d)}" aria-pressed="${v !== pv}">Envelope<span class="p">${esc(d)} only · ${money(unitPrice(p.envelope[d]))}</span></button>`).join("")}</div></div>`;
      }
    }
    if (it.kind === "unique" && SOLD.has(v.sku)) {
      foot.innerHTML = html + `<p class="sold-tag" style="font-size:16px">Sold</p><p class="muted" style="margin:0">This piece has found a home. DM @ci278ci if you'd like something similar.</p>`;
      return;
    }
    const ship = shipFor(v.sku), left = null;
    if (ship && !ship.open) {
      foot.innerHTML = html + `<p class="stock-left low"><b>Sold out</b> · my carving queue is full</p>
        <p class="muted" style="margin:0">Every stamp is carved by hand after you order. Leave your email and you'll be the first to know when they're back.</p>
        <form class="notify" data-notify><input type="email" required placeholder="you@email.com" aria-label="Your email" autocomplete="email"><button class="btn" type="submit">Notify me</button></form>
        <p class="hint" data-notify-msg></p>`;
      wireNotify(foot, p.title);
      return;
    }
    if (it.price == null) {
      foot.innerHTML = html + `<p class="price-soon">Price coming soon</p><a class="btn ghost" href="${DM}" target="_blank" rel="noopener">DM @ci278ci to ask</a>`;
      return;
    }
    html += `<div class="buyrow">${priceHTML(v.sku)}
      ${it.kind === "unique" ? "" : `<span class="qty"><button type="button" data-qd="-1" aria-label="Less">−</button><output>${state.qty}</output><button type="button" data-qd="1" aria-label="More">+</button></span>`}</div>
      ${buyBtn(v.sku, "data-add")}${ship ? `<p class="stock-left"><b>Ships within ${ship.weeks} week${ship.weeks > 1 ? "s" : ""}</b> · made to order</p><p class="muted" style="margin:0;font-size:14px">Each stamp is carved by hand after you order. I'll email you when it ships.</p>` : ""}<p class="hint" data-hint></p>`;
    foot.innerHTML = html;
    wireVariants();
    foot.querySelectorAll("[data-o]").forEach(b => b.addEventListener("click", () => {
      state.opts[b.dataset.o] = b.dataset.val; state.last = b.dataset.o;
      if (b.dataset.o === "version" || !p.envelope?.[state.opts.design]) state.env = false;
      draw();
    }));
    // Envelope picks its design too, since only some designs have one.
    foot.querySelectorAll("[data-env]").forEach(b => b.addEventListener("click", () => { state.env = true; state.opts.design = b.dataset.env; delete state.opts.version; state.last = "env"; draw(); }));
    foot.querySelectorAll("[data-qd]").forEach(b => b.addEventListener("click", () => { state.qty = Math.max(1, Math.min(left ?? 10, 10, state.qty + +b.dataset.qd)); draw(); }));
    foot.querySelector("[data-add]")?.addEventListener("click", () => {
      if (v !== pv) { addToCart(v.sku, {}, state.qty); return; }
      const missing = optKeys.filter(k => !state.opts[k]);
      if (missing.length) { foot.querySelector("[data-hint]").textContent = "Please choose " + missing.map(k => (OPTION_LABEL[k] || k).toLowerCase()).join(" and ") + " first."; return; }
      const opts = { ...(v.fixed || {}) }; optKeys.forEach(k => opts[k] = state.opts[k]);
      addToCart(v.sku, opts, state.qty);
    });
  }
  draw();
}
function renderBlindStrip() {
  const host = $("#blind"); if (!host) return;
  const b = CAT.blindBox;
  host.innerHTML = `<div class="blind">
    <img src="${ROOT}img/blind-box.jpg" alt="Small red hand-printed mini prints spread on a desk" loading="lazy">
    <div><p class="label">Handmade blind box</p><h3>A little surprise</h3>
      <p class="muted" style="margin:0">Every one is printed by hand and you won't know which design you get. $${b.each} each, or any ${b.bundleSize} for $${b.bundlePrice}. Mix and match. Add-on only: they ship together with another item.</p>
      <div class="rows">${BLIND.map(x => `<div class="row"><span><b>${esc(x.title)}</b> <span class="muted">· ${money(b.each)}</span></span>${buyBtn(x.sku, `data-blind="${x.sku}"`, "btn small")}</div>`).join("")}</div>
    </div></div>`;
  host.querySelectorAll("[data-blind]").forEach(btn => btn.addEventListener("click", () => addToCart(btn.dataset.blind)));
}

/* ===== ETCHINGS PAGE ===== */
let SOLD = new Set(), TAKEN = {}, SHIP = {};
// Made-to-order stamps: {weeks, open} from the checkout server (null = not made to order).
function shipFor(sku) { const g = CAT.items[sku]?.stockGroup; return g ? (SHIP[g] || { weeks: 1, open: true }) : null; }
async function loadSold() {
  if (!CHECKOUT_URL) return;
  // Never hold the page more than 3 seconds if the checkout server is slow.
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 3000);
  try { const r = await fetch(CHECKOUT_URL.replace(/\/$/, "") + "/sold", { signal: ctl.signal }); const d = await r.json(); SOLD = new Set(d.sold || []); TAKEN = d.taken || {}; SHIP = d.ship || {}; } catch (_) {}
  clearTimeout(t);
}
// #dream = one series (grid of prints), #dream-3 = one print (swipe through its photos).
function renderEtchings() {
  const host = $("#etchings"); if (!host) return;
  const id = location.hash.slice(1);
  const s = CAT.etchings.find(x => x.id === id);
  let print = null, ps = null;
  for (const x of CAT.etchings) for (const q of x.prints) if (q.id === id && !q.sold) { print = q; ps = x; }
  if (print) {
    const imgs = [...(print.imgs || [print.img]), CAT.etchingBack].filter(Boolean);
    const sold = SOLD.has(print.sku);
    document.title = `${ps.title} ${print.title} · Sihao Chen`;
    host.innerHTML = `<a class="back" href="#${esc(ps.id)}">← All ${esc(ps.title)} prints</a>
      <div class="etch-detail">
        <div class="etch-media">${carousel(imgs, `${ps.title} ${print.title}`)}<p class="hint">Swipe or use the arrows to see details and the back.</p></div>
        <div class="etch-info">
          <p class="label">Etching · one of one</p>
          <h1>${esc(ps.title)} <span class="ed">${esc(print.title)}</span></h1>
          ${sold ? `<p class="sold-tag">Sold</p>` : print.price ? `<div class="buyrow"><span class="price"><span class="now">${money(print.price)}</span></span></div>${buyBtn(print.sku, `data-etch="${esc(print.sku)}"`)}`
            : `<p class="price-soon">Price coming soon</p><a class="btn ghost" href="${DM}" target="_blank" rel="noopener">DM @ci278ci to ask</a>`}
          <p class="desc">${esc(ps.blurb)}</p>
          <p class="note-line">Print ${esc(print.title)} of the edition. Ships flat in a rigid envelope. Not part of the sale.</p>
        </div>
      </div>`;
    wireCarousels(host);
    host.querySelectorAll("[data-etch]").forEach(b => b.addEventListener("click", () => addToCart(b.dataset.etch)));
    return;
  }
  if (!s) {
    document.title = "Etchings · Sihao Chen";
    host.innerHTML = `<a class="back" href="${ROOT}shop/index.html#etching">← Back to shop</a>
      <div class="sec-head"><h1>Etchings</h1><p>Every impression is inked, wiped and printed by hand, so no two are the same. Pick a design to see each print.</p></div>
      <div class="series">${CAT.etchings.map(x => `<a class="cat etch" href="#${esc(x.id)}">${imgTag(x.cover || x.prints[0]?.img || "", x.title, "pic")}<h3>${esc(x.title)}</h3><p>Edition of ${x.edition} · ${etchFrom(x)}</p></a>`).join("")}</div>`;
    return;
  }
  document.title = `${s.title} · Etchings · Sihao Chen`;
  host.innerHTML = `<a class="back" href="${ROOT}shop/index.html#etching">← Back to shop</a>
    <div class="sec-head"><h1>${esc(s.title)}</h1><p>${esc(s.blurb)} Edition of ${s.edition}. Tap a print to see it up close.</p></div>
    <div class="prints">${s.prints.map(q => {
      const sold = q.sold || SOLD.has(q.sku);
      const inner = `<div class="pic-wrap">${imgTag(q.img, `${s.title} ${q.title}`, "pic")}${sold ? `<span class="sold-big"><span>Sold</span></span>` : ""}</div>
        <div class="row"><b>${esc(q.title)}</b>${sold ? `<span class="sold-tag">Sold${q.soldPrice ? ` · ${money(q.soldPrice)}` : ""}</span>` : q.price ? `<span class="price"><span class="now">${money(q.price)}</span></span>` : `<span class="muted" style="font-size:13px">Price coming soon</span>`}</div>`;
      return q.sold ? `<div class="print sold">${inner}</div>` : `<a class="print${sold ? " sold" : ""}" href="#${esc(q.id)}">${inner}</a>`;
    }).join("")}</div>
    <p class="note-line">One of one. Each print is unique and ships flat in a rigid envelope. Not part of the sale.</p>`;
}

/* ===== SWIPE GALLERY ===== */
function carousel(imgs, alt, whole = []) {
  const many = imgs.length > 1;
  return `<div class="car"><div class="car-track">${imgs.map((src, i) => src.endsWith(".mp4")
    ? `<video src="${esc(ROOT + src)}" poster="${esc(ROOT + src.replace(/\.mp4$/, ".jpg"))}" autoplay muted loop playsinline preload="${i ? "none" : "auto"}" aria-label="${esc(alt)}, making-of video"></video>`
    : `<img src="${esc(ROOT + src)}" alt="${esc(alt)}, photo ${i + 1}" loading="${i ? "lazy" : "eager"}"${whole?.includes(src) ? ' class="whole"' : ""}>`).join("")}</div>${many ? `
    <button type="button" class="car-btn prev" aria-label="Previous photo">‹</button><button type="button" class="car-btn next" aria-label="Next photo">›</button>
    <div class="car-dots">${imgs.map((_, i) => `<span${i ? "" : ' class="on"'}></span>`).join("")}</div>` : ""}</div>`;
}
// Phones: make sure reveal videos really start (muted + inline). If the phone blocks autoplay
// (e.g. iPhone Low Power Mode), show a play button and start on the first touch anywhere.
function startVideos(root) {
  root.querySelectorAll(".car video").forEach(v => {
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute("webkit-playsinline", "");
    const car = v.closest(".car");
    v.addEventListener("playing", () => car.classList.remove("tap-play"));
    const go = () => v.play()?.catch(() => car.classList.add("tap-play"));
    go();
    if (!car.querySelector(".car-play")) {
      const b = document.createElement("button");
      b.type = "button"; b.className = "car-play"; b.setAttribute("aria-label", "Play video"); b.textContent = "▶";
      b.addEventListener("click", e => { e.preventDefault(); v.play()?.catch(() => {}); });
      car.appendChild(b);
    }
    const once = () => { if (v.paused) v.play()?.catch(() => {}); };
    document.addEventListener("touchstart", once, { once: true, passive: true });
    document.addEventListener("click", once, { once: true });
  });
}
function wireCarousels(root) {
  startVideos(root);
  root.querySelectorAll(".car").forEach(c => {
    const t = c.querySelector(".car-track"), dots = [...c.querySelectorAll(".car-dots span")], n = dots.length;
    const at = () => Math.round(t.scrollLeft / t.clientWidth);
    const go = d => {
      const x = ((at() + d + n) % n) * t.clientWidth;
      t.scrollTo({ left: x, behavior: "smooth" });
      setTimeout(() => { if (Math.abs(t.scrollLeft - x) > 2) t.scrollLeft = x; }, 600); // if smooth scrolling did not finish
    };
    c.querySelector(".prev")?.addEventListener("click", e => { e.preventDefault(); go(-1); });
    c.querySelector(".next")?.addEventListener("click", e => { e.preventDefault(); go(1); });
    t.addEventListener("scroll", () => { const i = at(); dots.forEach((d, j) => d.classList.toggle("on", i === j)); }, { passive: true });
  });
}

/* ===== CUSTOM PAGE: recarve existing designs ===== */
const RECARVES = [
  // Photos: the carved block, then its print mirrored to match the block, then the print.
  { sku: "recarve-giant-1", title: "Titan No.1", size: "4 × 4.5 in (10 × 11.5 cm)", imgs: ["img/giant/g1-block.jpg", "img/giant/g1-sym.jpg", "img/giant/g1.jpg"] },
  { sku: "recarve-giant-2", title: "Titan No.2", size: "4 × 4.5 in (10 × 11.5 cm)", imgs: ["img/giant/g2-block.jpg", "img/giant/g2-sym.jpg", "img/giant/g2.jpg"] },
  { sku: "recarve-giant-3", title: "Titan No.3", size: "4 × 4.5 in (10 × 11.5 cm)", imgs: ["img/giant/g3-block.jpg", "img/giant/g3-sym.jpg", "img/giant/g3.jpg"] },
  { sku: "recarve-giant-4", title: "Titan No.4", size: "4 × 4.5 in (10 × 11.5 cm)", imgs: ["img/giant/g4-block.jpg", "img/giant/g4-sym.jpg", "img/giant/g4.jpg"] },
  { sku: "recarve-giant-5", title: "Titan No.5", size: "4 × 4.5 in (10 × 11.5 cm)", imgs: ["img/giant/g5-block.jpg", "img/giant/g5-sym.jpg", "img/giant/g5.jpg"] },
  { sku: "recarve-giant-6", title: "Titan No.6", size: "4 × 4.5 in (10 × 11.5 cm)", imgs: ["img/giant/g6-block.jpg", "img/giant/g6.jpg"] },
  { sku: "recarve-giant-7", title: "Titan No.7", size: "4 × 4.5 in (10 × 11.5 cm)", imgs: ["img/giant/g7-block.jpg", "img/giant/g7.jpg"] },
];
// Each re-carve also has its own detail page: product/index.html#recarve-giant-1
function recarveProduct(r) {
  return {
    id: r.sku, title: `Re-carved Stamp: ${r.title}`, tag: "Re-carve", back: ["custom/index.html#recarves", "Custom"],
    img: r.imgs[0], gallery: r.imgs.slice(1), whole: r.imgs.filter(i => i.includes("-sym")),
    alt: `${r.title} carved stamp block`,
    desc: "I carve a brand-new block of this design just for you. You get the stamp itself, so you can print it as many times as you like.",
    specs: ["Hand-carved rubber stamp, made to order", `About ${r.size}`, r.imgs.length > 2 ? "Photos: the block, the print mirrored to match the block, then the print" : "Photos: the block, then its print", "Made to order in 1–2 weeks · leave me a note at checkout"],
    variants: [{ label: "Stamp", sku: r.sku }]
  };
}
function findProduct(id) {
  const r = RECARVES.find(x => x.sku === id);
  return SHOP.find(x => x.id === id) || (r && recarveProduct(r));
}
function renderRecarves() {
  const host = $("#recarves"); if (!host) return;
  host.innerHTML = RECARVES.map(r => `<div class="tile">${carousel(r.imgs, r.title + " block", r.imgs.filter(i => i.includes("-sym")))}
    <div class="row"><a class="tlink" href="${ROOT}product/index.html#${r.sku}"><b>${esc(r.title)}</b></a><span class="p">${money(CAT.items[r.sku].price)}</span></div>
    ${r.size ? `<div class="muted" style="font-size:.85em">${esc(r.size)}</div>` : ""}
    <a class="tlink more" href="${ROOT}product/index.html#${r.sku}">See details →</a>
    ${buyBtn(r.sku, `data-recarve="${r.sku}"`, "btn small")}</div>`).join("");
  wireCarousels(host);
  host.querySelectorAll(".tile").forEach((t, i) => t.querySelector(".car-track").addEventListener("click", () => { location.href = `${ROOT}product/index.html#${RECARVES[i].sku}`; }));
  host.querySelectorAll("[data-recarve]").forEach(b => b.addEventListener("click", () => addToCart(b.dataset.recarve)));
}

/* ===== PORTFOLIO (home) =====
   #arts (default) · #projects · #ceramics · #linocut · #etching
   #p-<project id> = one project page · #c-<ceramic id> = one ceramic piece */
const PF_TABS = [["arts", "Arts"], ["projects", "Projects"], ["ceramics", "Ceramics"], ["linocut", "Linocut"], ["etching", "Etching"]];
function pfImg(src, alt, cls = "") { return `<img src="${esc(ROOT + src)}" alt="${esc(alt)}" loading="lazy"${cls ? ` class="${cls}"` : ""}>`; }
function renderPortfolio() {
  const P = CAT.portfolio, tabs = $("#pf-tabs"), grid = $("#pf"), hello = $("#pf-hello");
  if (!tabs || !grid || !P) return;
  let id = decodeURIComponent(location.hash.slice(1)).toLowerCase();
  if (id === "tarot") id = "p-under-the-gaze"; // older link
  const proj = id.startsWith("p-") && P.projects.find(x => x.id === id.slice(2));
  const cer = id.startsWith("c-") && P.ceramics.find(x => x.id === id.slice(2));
  const tab = proj ? "projects" : cer ? "ceramics" : (PF_TABS.some(t => t[0] === id) ? id : "arts");
  if (hello) hello.innerHTML = `<div class="pf-cats">${P.avatars.map(a => pfImg(a, "Cat illustration")).join("")}</div><p class="pf-hi">${esc(P.greeting)}</p>`;
  tabs.innerHTML = PF_TABS.map(([k, label]) => `<a class="chip" href="#${k}" aria-pressed="${k === tab}" style="text-decoration:none">${label}</a>`).join("");
  grid.className = "pf";
  if (proj || cer) {
    const x = proj || cer, back = proj ? ["projects", "All projects"] : ["ceramics", "All ceramics"];
    grid.className = "pf-detail";
    grid.innerHTML = `<a class="back" href="#${back[0]}">← ${back[1]}</a>
      <h1>${esc(x.title)}</h1>${x.kind ? `<p class="label">${esc(x.kind)}</p>` : ""}
      ${x.meta ? `<dl class="pf-meta">${x.meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
      ${x.text ? x.text.split("\n").filter(Boolean).map(t => `<p class="pf-text">${esc(t)}</p>`).join("") : ""}
      <div class="pf-stack${cer ? " two" : x.cols === 2 ? " two-desk" : ""}">${x.imgs.map((src, i) => pfImg(src, `${x.title}, image ${i + 1}`)).join("")}</div>
      <a class="back" href="#${back[0]}" style="margin-top:24px">← ${back[1]}</a>`;
    return;
  }
  const card = (href, src, title, sub) => `<a class="pf-card" href="${href}"><figure>${pfImg(src, title)}<figcaption><b>${esc(title)}</b>${sub ? ` · ${esc(sub)}` : ""}</figcaption></figure></a>`;
  if (tab === "arts") grid.innerHTML = P.arts.map(src => `<figure>${pfImg(src, "Artwork by Sihao Chen")}</figure>`).join("");
  if (tab === "projects") { grid.className = "pf-projects"; grid.innerHTML = P.projects.map(x => card(`#p-${x.id}`, x.cover || x.imgs[0], x.title, x.kind)).join(""); }
  if (tab === "ceramics") grid.innerHTML = P.ceramics.map(x => card(`#c-${x.id}`, x.imgs[0], x.title, "")).join("");
  if (tab === "linocut") grid.innerHTML = P.linocut.map(w => card(ROOT + w.link, w.img, w.title, "")).join("");
  if (tab === "etching") {
    // One print per row: Gun, Lab, Dream Creature (catalog order), then display-only pieces.
    const X = P.etchingExtra;
    grid.className = "pf-list";
    grid.innerHTML = CAT.etchings.map(s => `<h2 class="sub">${esc(s.title)} <span class="muted">· edition of ${s.edition}</span></h2>` +
      s.prints.filter(q => q.img).map(q => card(`${ROOT}etchings/index.html#${q.sold ? s.id : q.id}`, q.img, `${s.title} ${q.title}`, q.sold || SOLD.has(q.sku) ? "Sold" : "")).join("")).join("") +
      (X ? `<h2 class="sub">${esc(X.title)} <span class="muted">· ${esc(X.note)}</span></h2>` + X.imgs.map(src => `<figure>${pfImg(src, X.title)}</figure>`).join("") : "");
  }

}

/* ===== ORIGINALS PAGE ===== */
function renderOriginals() {
  const host = $("#products-others"); if (!host) return;
  host.innerHTML = CAT.originals.map(o => `<div class="pcard">
    ${o.link ? `<a class="pimg" href="${esc(ROOT + o.link)}">` : `<div class="pimg">`}${imgTag(o.img, o.title)}<span class="tag">One of one</span>${o.link ? "</a>" : "</div>"}
    ${o.link ? `<a href="${esc(ROOT + o.link)}" style="color:inherit;text-decoration:none"><b>${esc(o.title)}</b></a>` : `<b>${esc(o.title)}</b>`}
    <span class="meta">${esc(o.medium)}${o.size ? " · " + esc(o.size) : ""}</span>
    ${o.sku && SOLD.has(o.sku) ? `<span class="sold-tag">Sold</span>` : o.price ? `<span class="price"><span class="now">${money(o.price)}</span></span>` : `<span class="muted" style="font-size:13px">Price coming soon</span>`}
    ${o.sku && SOLD.has(o.sku) ? "" : `<a class="btn small ghost" href="${DM}" target="_blank" rel="noopener">Inquire</a>`}
  </div>`).join("");
}

/* ===== COPY EMAIL ===== */
function wireCopy() {
  const btn = $("#copy"), el = $("#email"); if (!btn || !el) return;
  btn.addEventListener("click", () => {
    const sel = () => getSelection().selectAllChildren(el);
    try { navigator.clipboard.writeText(el.textContent).then(() => { btn.textContent = "Copied"; setTimeout(() => btn.textContent = "Copy email", 1600); }, sel); } catch (_) { sel(); }
  });
}

/* ===== BOOT ===== */
(async function boot() {
  track("view");
  if (["product", "etchings", "portfolio"].includes(PAGE)) addEventListener("hashchange", () => track("view"));
  buildChrome();
  wireCopy();
  try { await loadCatalog(); } catch (e) { console.error("catalog", e); return; }
  if (new URLSearchParams(location.search).get("paid") === "1") { writeCart([]); toast("Thank you! Your order is in."); history.replaceState(null, "", location.pathname); }
  // Drop products that left the shop from old carts, so checkout is never blocked by something the cart can't show.
  const cart0 = readCart(), kept = cart0.filter(l => CAT.items[l.sku] || uniqueItem(l.sku));
  if (kept.length !== cart0.length) writeCart(kept);
  renderCartCount();
  await Promise.all([loadGeo(), ["shop", "etchings", "product", "portfolio"].includes(PAGE) && loadSold()]);
  renderPlace();
  if (PAGE === "shop") renderShop();
  if (PAGE === "etchings") { renderEtchings(); addEventListener("hashchange", () => { renderEtchings(); scrollTo(0, 0); }); }
  if (PAGE === "originals") renderOriginals();
  if (PAGE === "custom") renderRecarves();
  if (PAGE === "product") { renderProduct(); addEventListener("hashchange", () => { renderProduct(); scrollTo(0, 0); }); }
  if (PAGE === "portfolio") { renderPortfolio(); addEventListener("hashchange", () => { renderPortfolio(); const t = $("#pf-tabs"); if (t && location.hash) t.scrollIntoView({ block: "start" }); }); }
  let wasSale = saleState();
  if (tickBanner()) {
    const t = setInterval(() => {
      if (!tickBanner()) clearInterval(t);
      const s = saleState(); if (s !== wasSale) { wasSale = s; if (PAGE === "shop") renderShop(); renderDrawer(); }
    }, 1000);
  }
})();
