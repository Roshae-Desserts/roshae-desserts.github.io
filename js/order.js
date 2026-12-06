// Order form: size picker, total, save to Supabase, email via EmailJS.
(() => {
const PRICE = { Petite: 1700, Grande: 6800 };
const $ = id => document.getElementById(id);
const form = $("orderForm");
document.querySelectorAll(".wa").forEach(a => { a.href = "https://wa.me/" + WHATSAPP_NUMBER; });
if (!form) return;   // this page has no order form
// 6 characters from a 32-letter set with no look-alikes (no 0/O/1/I): about 1 billion combinations
const newOrderNo = () => {
  const set = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", v = crypto.getRandomValues(new Uint8Array(6));
  return "RS-" + [...v].map(n => set[n % 32]).join("");
};
const fmt = n => "PKR " + n.toLocaleString("en-US");

// earliest delivery date
const d = new Date(); d.setDate(d.getDate() + MIN_DAYS_NOTICE);
$("date").min = $("date").value = d.toISOString().slice(0, 10);

// ---- menu and cart ----
const products = PRODUCTS.filter(p => p.available && p.sizes.every(s => s.price > 0));
const cart = {};                                   // "productId|Size" -> quantity
const MAX = 20;                                    // per size, across all flavours (matches the database check)
const key = (p, s) => p.id + "|" + s.size;
const qty = k => cart[k] || 0;
const sameSize = (size, except) => Object.keys(cart).filter(k => k !== except && k.split("|")[1] === size).reduce((n, k) => n + cart[k], 0);
const setQty = (k, n) => { n = Math.max(0, Math.min(parseInt(n, 10) || 0, MAX - sameSize(k.split("|")[1], k))); if (n) cart[k] = n; else delete cart[k]; };
const lines = () => products.flatMap(p => p.sizes.map(s => ({ p, s, k: key(p, s), qty: qty(key(p, s)) }))).filter(l => l.qty > 0);
const subtotal = () => lines().reduce((t, l) => t + l.s.price * l.qty, 0);
const deliveryFee = () => (subtotal() === 0 || subtotal() >= FREE_DELIVERY_FROM) ? 0 : DELIVERY_FEE;
const total = () => subtotal() + deliveryFee();
const orderItems = () => lines().map(l => ({ product: l.p.name, size: l.s.size, qty: l.qty, price: l.s.price }));
const sizeQty = size => lines().filter(l => l.s.size === size).reduce((n, l) => n + l.qty, 0);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const pick = $("pick");
let active = products[0], activeSize = active && active.sizes[0].size;
if (active) setQty(key(active, active.sizes[0]), 1);   // start with one of the first item

const show = size => {
  pick.querySelectorAll(".prev img").forEach(i => i.classList.toggle("on", i.dataset.size === size));
  pick.querySelectorAll(".srow").forEach(r => r.classList.toggle("active", r.dataset.size === size));
};
const refresh = () => {
  pick.querySelectorAll(".step input").forEach(i => { if (document.activeElement !== i) i.value = qty(i.dataset.k); });
  pick.querySelectorAll(".srow").forEach(r => r.classList.toggle("has", qty(r.dataset.k) > 0));
  const L = lines();
  pick.querySelectorAll("[data-tab]").forEach(b => {
    const n = L.filter(l => l.p.id === b.dataset.tab).reduce((t, l) => t + l.qty, 0);
    b.querySelector(".cnt").textContent = n ? " (" + n + ")" : "";
  });
  const list = $("tallyList");
  if (list) list.innerHTML = L.length ? L.map(l => `<li><span class="nm">${l.qty} × ${esc(l.p.tab)} ${l.s.size}</span><span>${fmt(l.s.price * l.qty)}</span><span class="mini"><button type="button" aria-label="One less ${esc(l.p.tab)} ${l.s.size}" data-tk="${l.k}" data-d="-1">−</button><button type="button" aria-label="One more ${esc(l.p.tab)} ${l.s.size}" data-tk="${l.k}" data-d="1">+</button></span></li>`).join("") : '<li class="none">Nothing added yet.</li>';
  const s = subtotal(), fee = deliveryFee();
  $("subtotal").textContent = fmt(s);
  $("delivery").innerHTML = s === 0 ? "–" : fee === 0 ? "<s>" + fmt(DELIVERY_FEE) + "</s><strong>Free</strong>" : fmt(fee);
  $("hint").textContent = s > 0 && s < FREE_DELIVERY_FROM ? "Add " + fmt(FREE_DELIVERY_FROM - s) + " more for free delivery" : "";
  $("total").textContent = fmt(total());
};
function draw() {
  const p = active;
  pick.innerHTML =
    (products.length > 1 ? `<div class="ptabs" role="tablist">${products.map(x => `<button type="button" role="tab" aria-selected="${x === p}" class="${x === p ? "on" : ""}" data-tab="${x.id}">${esc(x.tab)}${x.badge ? ` <em>${esc(x.badge)}</em>` : ""}<span class="cnt"></span></button>`).join("")}</div>` : "") +
    `<div class="prev" aria-hidden="true">${p.sizes.map(s => `<img src="${esc(s.photo)}" alt="" data-size="${s.size}" style="object-position:${esc(s.pos || "50% 50%")}">`).join("")}</div>` +
    `<div class="sizesel">${p.sizes.map(s => `<div class="srow" data-k="${key(p, s)}" data-size="${s.size}"><div><strong>${s.size}</strong><span>${esc(s.weight)}, serves ${esc(s.serves)}</span><span>${fmt(s.price)}</span></div><div class="step"><button type="button" aria-label="One less ${s.size}" data-d="-1">−</button><input type="number" min="0" max="${MAX}" aria-label="${s.size} quantity" data-k="${key(p, s)}"><button type="button" aria-label="One more ${s.size}" data-d="1">+</button></div></div>`).join("")}</div>` +
    `<div class="tally"><h3>Your order</h3><ul id="tallyList"></ul></div>`;
  show(activeSize); refresh();
}
pick.addEventListener("click", e => {
  const tab = e.target.closest("[data-tab]");
  if (tab) { active = products.find(x => x.id === tab.dataset.tab); activeSize = active.sizes[0].size; draw(); return; }
  const row = e.target.closest(".srow");
  if (row) { activeSize = row.dataset.size; show(activeSize); }
  const b = e.target.closest("button[data-d]"); if (!b) return;
  const k = b.dataset.tk || b.closest(".srow").dataset.k;
  setQty(k, qty(k) + (+b.dataset.d)); refresh();
});
pick.addEventListener("input", e => { const i = e.target.closest(".step input"); if (i) { setQty(i.dataset.k, i.value); refresh(); } });
pick.addEventListener("change", e => { const i = e.target.closest(".step input"); if (i) i.value = qty(i.dataset.k); });
pick.addEventListener("focusin", e => { const row = e.target.closest(".srow"); if (row) { activeSize = row.dataset.size; show(activeSize); } });
if (active) draw(); else { pick.textContent = "Ordering is closed right now."; refresh(); }

// "Order Petite / Grande" buttons in the Offerings slideshow open the right flavour and size here
let touched = false;
["click", "input"].forEach(t => pick.addEventListener(t, () => { touched = true; }, true));
document.addEventListener("roshae:order", e => {
  const p = products.find(x => x.id === e.detail.id); if (!p) return;
  if (!touched) Object.keys(cart).forEach(k => delete cart[k]);   // drop the untouched starting item
  active = p; activeSize = e.detail.size;
  const k = p.id + "|" + activeSize; if (!qty(k)) setQty(k, 1);
  touched = true; draw();
});

// submit
form.addEventListener("submit", async e => {
  e.preventDefault();
  const err = $("err"); err.style.display = "none";
  if (form.website.value) return;                    // honeypot: bots fill this
  if (!form.checkValidity()) {
    form.reportValidity(); return;
  }
  if (total() === 0) {
    err.textContent = "Add at least one item to your order."; err.style.display = "block"; return;
  }
  const orderNo = newOrderNo();
  const row = {
    order_no: orderNo, name: form.name.value.trim(), email: form.email.value.trim(),
    phone: form.phone.value.trim(), address: form.addr.value.trim(), petite_qty: sizeQty("Petite"), grande_qty: sizeQty("Grande"), delivery_date: form.date.value, delivery_time: form.time.value || null,
    payment: form.pay.value, notes: form.notes.value.trim() || null, total: total(), delivery_charged: deliveryFee(), status: "new", items: orderItems()
  };
  const btn = $("submitBtn"); btn.disabled = true; btn.textContent = "Sending…";
  try {
    if (SUPABASE_URL.includes("YOUR-PROJECT")) {
      console.warn("Supabase not configured: demo mode, order not saved.");
    } else {
      let r;
      for (let i = 0; i < 4; i++) {       // if the order number already exists (409), make a new one and retry
      r = await fetch(SUPABASE_URL + "/rest/v1/orders", {
        method: "POST",
        headers: Object.assign({ "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY, Prefer: "return=minimal" },
          SUPABASE_ANON_KEY.startsWith("sb_") ? {} : { Authorization: "Bearer " + SUPABASE_ANON_KEY }),
        body: JSON.stringify(row)
      });
      if (r.status !== 409) break;
      row.order_no = newOrderNo();
      }
      if (!r.ok) throw new Error("HTTP " + r.status + " " + await r.text());
      notify(row);
    }
    showDone(row);
  } catch (x) {
    console.error("Order failed:", x);
    err.textContent = "Your order didn’t send. Check your connection and try again, or message us on Instagram.";
    err.style.display = "block"; btn.disabled = false; btn.textContent = "Send pre-order";
  }
});

// emails the owner; never blocks or fails the order
function notify(r) {
  if (EMAILJS_PUBLIC_KEY.includes("YOUR")) return;
  const items = r.items.map(i => i.qty + " × " + i.product + " " + i.size).join(", ");
  fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: EMAILJS_SERVICE_ID, template_id: EMAILJS_TEMPLATE_ID, user_id: EMAILJS_PUBLIC_KEY,
      template_params: {
        order_no: r.order_no, items, total: fmt(r.total), delivery_fee: r.delivery_charged ? fmt(r.delivery_charged) : "Free", name: r.name, email: r.email, phone: r.phone,
        address: r.address, delivery: r.delivery_date + (r.delivery_time ? " at " + r.delivery_time : ""),
        payment: r.payment, notes: r.notes || "None"
      }
    })
  }).catch(() => {});
}

function showDone(r) {
  const text = [
    "Order " + r.order_no, ...r.items.map(i => i.qty + " × " + i.product + " (" + i.size + ")"), "Delivery fee: " + (r.delivery_charged ? fmt(r.delivery_charged) : "Free"), "Total: " + fmt(r.total),
    "Delivery: " + r.delivery_date + (r.delivery_time ? " at " + r.delivery_time : ""),
    "Payment: " + r.payment, "Name: " + r.name, "Phone: " + r.phone, "Address: " + r.address,
    r.notes ? "Notes: " + r.notes : ""
  ].filter(Boolean).join("\n");
  $("orderNo").textContent = r.order_no; $("summary").textContent = text;
  $("waLink").href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent("Hi Roshae! Here is my order:\n" + text);
  form.style.display = "none"; const done = $("done"); done.style.display = "block"; done.focus();
  $("copyBtn").onclick = async () => {
    try { await navigator.clipboard.writeText(text); $("copyBtn").textContent = "Copied"; }
    catch { $("copyBtn").textContent = "Select and copy the text above"; }
  };
}
})();
