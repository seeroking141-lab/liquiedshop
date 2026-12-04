/* ---------- EDIT HERE ---------- */
const WHATSAPP = "919061435581";   // country code 91 + number
const SHOP = "Home Liquids";
const DIRECT_ON_TAP = false;       // true = tapping a product opens WhatsApp straight away
const BANNER_PRODUCT = "floor";    // product shown in the second hero banner
const BEST_SELLER = "dish";
const NEW_ARRIVAL = "fabric";
const PERKS = ["Quality checked", "Easy ordering on WhatsApp", "Quick replies", "Fair prices"];

// price = selling price, mrp = old price (shows the discount).
// To use a real photo, add:  image: "photo.jpg"   to a product.
const products = [
  { id:"floor", name:"Citrus Floor Cleaner", cat:"Floor Care", short:"Floor", size:"1 litre", price:120, mrp:150,
    color:"#F2B632", cap:"#14231A", tint:"#FFF3D1",
    summary:"Everyday floor cleaner with a fresh citrus smell. Lifts dust and sticky marks without leaving a film.",
    details:[["Size","1 litre"],["Fragrance","Citrus"],["Best for","Tiles, marble, vinyl"],["How to use","1 cap in a bucket of water, then mop"],["Shelf life","24 months"]] },
  { id:"dish", name:"Lemon Dishwash Liquid", cat:"Kitchen", short:"Dish", size:"500 ml", price:85, mrp:100,
    color:"#7ED957", cap:"#1B5E20", tint:"#E6F7DC",
    summary:"Thick, foamy liquid that cuts oil on plates, pans and steel vessels. Gentle scent of lemon.",
    details:[["Size","500 ml"],["Fragrance","Lemon"],["Best for","Utensils, steel, glass"],["How to use","A few drops on a wet sponge, then rinse"],["Shelf life","24 months"]] },
  { id:"hand", name:"Aqua Hand Wash", cat:"Hand Care", short:"Hand", size:"250 ml", price:70, mrp:90,
    color:"#F28BB0", cap:"#7A1F4B", tint:"#FDE8F0",
    summary:"Soft hand wash with a light, clean fragrance. Comes with a pump for easy use at the sink.",
    details:[["Size","250 ml"],["Fragrance","Fresh aqua"],["Best for","Daily hand washing"],["How to use","1 pump, lather for 20 seconds, rinse"],["Shelf life","24 months"]] },
  { id:"glass", name:"Glass & Surface Cleaner", cat:"Floor Care", short:"Glass", size:"500 ml", price:95, mrp:120,
    color:"#5AA9F0", cap:"#0D3B66", tint:"#E3F1FD",
    summary:"Spray-on cleaner for windows, mirrors and tables. Dries clear with no streaks.",
    details:[["Size","500 ml"],["Fragrance","Light, fresh"],["Best for","Glass, mirrors, steel, tables"],["How to use","Spray and wipe with a dry cloth"],["Shelf life","24 months"]] },
  { id:"toilet", name:"Toilet Cleaner", cat:"Bathroom", short:"Toilet", size:"500 ml", price:90, mrp:110,
    color:"#2FB5A8", cap:"#0B4F49", tint:"#DDF4F1",
    summary:"Thick liquid that clings to the bowl and removes stains and marks. Fresh scent after cleaning.",
    details:[["Size","500 ml"],["Fragrance","Fresh mint"],["Best for","Toilet bowls, bathroom tiles"],["How to use","Apply under the rim, leave 10 minutes, scrub and flush"],["Shelf life","24 months"]] },
  { id:"fabric", name:"Fabric Softener", cat:"Laundry", short:"Fabric", size:"1 litre", price:140, mrp:175,
    color:"#B79CF2", cap:"#3B2A73", tint:"#F0EAFD",
    summary:"Makes clothes soft and leaves a lasting fresh smell. Works in machine and hand wash.",
    details:[["Size","1 litre"],["Fragrance","Lavender"],["Best for","Cotton, linen, daily wear"],["How to use","Add 1 cap to the final rinse"],["Shelf life","24 months"]] }
];
/* ------------------------------- */

const byId = id => products.find(p => p.id === id);
const rupee = n => "₹" + n.toLocaleString("en-IN");
const off = p => Math.round((p.mrp - p.price) / p.mrp * 100);
const $ = id => document.getElementById(id);
const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
let uid = 0;

function bottle(p, animate){
  const id = "c" + (++uid);
  return `
  <svg viewBox="0 0 120 200" role="img" aria-label="${p.name} bottle">
    <defs><clipPath id="${id}"><path d="M30 54Q30 40 48 40H72Q90 40 90 54V176Q90 192 74 192H46Q30 192 30 176Z"/></clipPath></defs>
    <rect x="44" y="6" width="32" height="18" rx="4" fill="${p.cap}"/>
    <rect x="48" y="24" width="24" height="16" fill="${p.cap}" opacity=".85"/>
    <path d="M30 54Q30 40 48 40H72Q90 40 90 54V176Q90 192 74 192H46Q30 192 30 176Z" fill="#ffffff" fill-opacity=".6"/>
    <g clip-path="url(#${id})"><rect class="${animate ? "liquid" : ""}" x="30" y="62" width="60" height="132" fill="${p.color}"/></g>
    <rect x="38" y="104" width="44" height="52" rx="8" fill="#fff" fill-opacity=".92"/>
    <path d="M60 112c-6 8-9 12-9 17a9 9 0 0 0 18 0c0-5-3-9-9-17z" fill="${p.color}"/>
    <text x="60" y="150" text-anchor="middle" font-size="10" font-weight="700" fill="${p.cap}" font-family="sans-serif">${p.short}</text>
    <path d="M36 60v110" stroke="#fff" stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}
const pic = (p, animate) => p.image ? `<img src="${p.image}" alt="${p.name}">` : bottle(p, animate);

/* ---------- Cart (kept in this browser) ---------- */
let cart = {};
try { cart = JSON.parse(localStorage.getItem("hl-cart") || "{}"); } catch (e) {}
Object.keys(cart).forEach(id => { if (!byId(id) || !(cart[id] > 0)) delete cart[id]; });
const saveCart = () => { try { localStorage.setItem("hl-cart", JSON.stringify(cart)); } catch (e) {} };
const cartIds = () => Object.keys(cart).filter(id => cart[id] > 0);
const cartTotal = () => cartIds().reduce((s, id) => s + byId(id).price * cart[id], 0);

function updateCount(){
  const n = cartIds().reduce((s, id) => s + cart[id], 0);
  $("count").textContent = n;
  $("count").hidden = n === 0;
  $("cartBtn").setAttribute("aria-label", n ? `Open cart, ${n} items` : "Open cart");
}

let toastTimer;
function toast(msg){
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}

function addToCart(id, n){
  cart[id] = Math.min(20, (cart[id] || 0) + n);
  saveCart(); updateCount(); toast("Added to cart");
}

/* ---------- WhatsApp ---------- */
function openWhatsApp(text){
  const t = encodeURIComponent(text);
  if (isMobile){
    window.location.href = `whatsapp://send?phone=${WHATSAPP}&text=${t}`;
    setTimeout(() => { if (!document.hidden) window.location.href = `https://wa.me/${WHATSAPP}?text=${t}`; }, 1800);
  } else {
    window.open(`https://wa.me/${WHATSAPP}?text=${t}`, "_blank", "noopener");
  }
}
const lineText = (p, n) => `${p.name} (${p.size}) x ${n} = ${rupee(p.price * n)}`;
const oneMessage = (p, n) => `Hello ${SHOP}, I want to order:\n\n${lineText(p, n)}\n\nTotal: ${rupee(p.price * n)}`;
const cartMessage = () => `Hello ${SHOP}, I want to order:\n\n` +
  cartIds().map((id, i) => `${i + 1}. ${lineText(byId(id), cart[id])}`).join("\n") +
  `\n\nTotal: ${rupee(cartTotal())}`;

/* ---------- Page setup ---------- */
$("brand").textContent = SHOP;
document.title = SHOP;
const local = WHATSAPP.slice(-10);
const phone = $("phone");
phone.textContent = "Call " + local.slice(0, 5) + " " + local.slice(5);
phone.href = "tel:+" + WHATSAPP;
$("chat").addEventListener("click", () => openWhatsApp(`Hello ${SHOP}, I have a question.`));
$("foot").textContent = `${SHOP}. Sample products and prices for testing. Call or WhatsApp ${local.slice(0,5)} ${local.slice(5)}.`;

const hero = byId(BANNER_PRODUCT), best = byId(BEST_SELLER), fresh = byId(NEW_ARRIVAL);
$("art1").innerHTML = bottle(products[1]);
$("b2name").textContent = hero.name;  $("b2btn").dataset.open = hero.id;  $("art2").innerHTML = bottle(hero);
$("p1name").textContent = best.name;  $("p1btn").dataset.open = best.id;  $("art3").innerHTML = bottle(best);
$("p2name").textContent = fresh.name; $("p2btn").dataset.open = fresh.id; $("art4").innerHTML = bottle(fresh);
$("perks").innerHTML = PERKS.map(t => `<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.500"/></svg>${t}</li>`).join("");

/* ---------- Products: filter + grid ---------- */
const cats = ["All", ...new Set(products.map(p => p.cat))];
let cat = "All", query = "";

function renderChips(){
  $("chips").innerHTML = cats.map(c => `<button class="chip" data-cat="${c}" aria-pressed="${c === cat}">${c}</button>`).join("");
}

function renderGrid(){
  const q = query.trim().toLowerCase();
  const list = products.filter(p =>
    (cat === "All" || p.cat === cat) &&
    (!q || (p.name + " " + p.cat + " " + p.size).toLowerCase().includes(q)));
  $("grid").innerHTML = list.map(p => `
    <li class="pcard">
      <button class="picbtn" data-open="${p.id}" aria-label="View details for ${p.name}">
        <span class="badge">-${off(p)}%</span>
        <span class="pic" style="background:${p.tint}">${pic(p, false)}</span>
      </button>
      <h3 class="pname"><button class="namebtn" data-open="${p.id}">${p.name}</button></h3>
      <span class="cat">${p.cat}, ${p.size}</span>
      <div class="prices"><b>${rupee(p.price)}</b><s>${rupee(p.mrp)}</s></div>
      <button class="add" data-add="${p.id}" aria-label="Add ${p.name} to cart">Add to cart</button>
    </li>`).join("");
  $("none").hidden = list.length > 0;
}

$("chips").addEventListener("click", e => {
  const b = e.target.closest("[data-cat]"); if (!b) return;
  cat = b.dataset.cat; renderChips(); renderGrid();
});
$("viewAll").addEventListener("click", () => {
  cat = "All"; query = ""; $("q").value = ""; renderChips(); renderGrid();
});
$("searchBtn").addEventListener("click", () => {
  const row = $("searchRow"), show = row.hidden;
  row.hidden = !show; $("searchBtn").setAttribute("aria-expanded", show);
  if (show) $("q").focus();
});
$("q").addEventListener("input", e => { query = e.target.value; renderGrid(); });
$("q").addEventListener("keydown", e => { if (e.key === "Enter") $("shop").scrollIntoView(); });

/* ---------- Product sheet ---------- */
const sheet = $("sheet"), cartDlg = $("cartDlg");
let current = null, qty = 1, opener = null;

function updateSheet(){
  sheet.querySelector("output").textContent = qty;
  sheet.querySelector("[data-wa]").textContent = `Order ${rupee(current.price * qty)} on WhatsApp`;
  sheet.querySelector("[data-dec]").disabled = qty <= 1;
}

function openProduct(id, btn){
  const p = byId(id); if (!p) return;
  if (DIRECT_ON_TAP) return openWhatsApp(oneMessage(p, 1));
  current = p; qty = 1; opener = btn;
  const facts = p.details.slice(0, 3).map(d => d[1]);
  const more = p.details.slice(3);
  sheet.setAttribute("aria-label", p.name);
  sheet.innerHTML = `
    <div class="sheet-pic" style="background:${p.tint}">
      <button class="close" data-close aria-label="Close">×</button>
      ${pic(p, true)}
    </div>
    <div class="sheet-body">
      <h2>${p.name}</h2>
      <p class="sheet-price"><b>${rupee(p.price)}</b><s>${rupee(p.mrp)}</s><em>-${off(p)}%</em></p>
      <p class="summary">${p.summary}</p>
      <ul class="facts">${facts.map(f => `<li>${f}</li>`).join("")}</ul>
      <details>
        <summary>More details</summary>
        <dl>${more.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
      </details>
    </div>
    <div class="order-bar">
      <div class="bar-row">
        <div class="qty">
          <button data-dec aria-label="Decrease quantity">−</button>
          <output aria-live="polite">1</output>
          <button data-inc aria-label="Increase quantity">+</button>
        </div>
        <button class="ghost" data-sheet-add>Add to cart</button>
      </div>
      <button class="wa" data-wa></button>
    </div>`;
  updateSheet();
  document.body.classList.add("locked");
  sheet.showModal();
  sheet.scrollTop = 0;
}

sheet.addEventListener("click", e => {
  if (e.target === sheet || e.target.closest("[data-close]")) return sheet.close();
  if (e.target.closest("[data-wa]")) return openWhatsApp(oneMessage(current, qty));
  if (e.target.closest("[data-sheet-add]")){ addToCart(current.id, qty); return sheet.close(); }
  if (e.target.closest("[data-inc]") && qty < 20){ qty++; updateSheet(); }
  if (e.target.closest("[data-dec]") && qty > 1){ qty--; updateSheet(); }
});

/* ---------- Cart dialog ---------- */
function renderCart(){
  const ids = cartIds();
  const head = `<div class="cart-head"><h2>Your cart</h2><button class="x" data-close aria-label="Close cart">×</button></div>`;
  if (!ids.length){
    cartDlg.innerHTML = head + `<p class="empty-cart">Your cart is empty. Pick a product and tap Add to cart.</p>
      <div class="order-bar"><button class="wa" data-close data-goshop>Shop Now</button></div>`;
    return;
  }
  cartDlg.innerHTML = head + `
    <ul class="lines">${ids.map(id => { const p = byId(id); return `
      <li class="line">
        <span class="thumb" style="background:${p.tint}">${pic(p, false)}</span>
        <span class="ln"><b>${p.name}</b><small>${p.size}, ${rupee(p.price)}</small></span>
        <span class="qty">
          <button data-cdec="${id}" aria-label="Decrease ${p.name}">−</button>
          <output>${cart[id]}</output>
          <button data-cinc="${id}" aria-label="Increase ${p.name}">+</button>
        </span>
      </li>`; }).join("")}
    </ul>
    <div class="order-bar">
      <div class="total"><span>Total</span><span>${rupee(cartTotal())}</span></div>
      <button class="wa" data-cwa>Order on WhatsApp</button>
    </div>`;
}

function openCart(){
  renderCart();
  document.body.classList.add("locked");
  cartDlg.showModal();
}

cartDlg.addEventListener("click", e => {
  if (e.target === cartDlg || e.target.closest("[data-close]")){
    const go = e.target.closest("[data-goshop]");
    cartDlg.close(); if (go) $("shop").scrollIntoView();
    return;
  }
  if (e.target.closest("[data-cwa]")) return openWhatsApp(cartMessage());
  const inc = e.target.closest("[data-cinc]"), dec = e.target.closest("[data-cdec]");
  if (inc && cart[inc.dataset.cinc] < 20) cart[inc.dataset.cinc]++;
  if (dec){ const id = dec.dataset.cdec; cart[id]--; if (cart[id] <= 0) delete cart[id]; }
  if (inc || dec){ saveCart(); updateCount(); renderCart(); }
});
$("cartBtn").addEventListener("click", openCart);

/* ---------- Shared clicks ---------- */
document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) return addToCart(add.dataset.add, 1);
  const open = e.target.closest("[data-open]");
  if (open) openProduct(open.dataset.open, open);
});

[sheet, cartDlg].forEach(d => d.addEventListener("close", () => {
  document.body.classList.remove("locked");
  if (d === sheet && opener && document.contains(opener)) opener.focus();
}));

renderChips(); renderGrid(); updateCount();
