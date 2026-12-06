// Offerings slideshow: one slide per available product, built from PRODUCTS in config.js.
(() => {
const sec = document.getElementById("sizes"), box = document.getElementById("slides"), ctrl = document.getElementById("ctrl");
if (!sec || !box || typeof PRODUCTS === "undefined") return;
const items = PRODUCTS.filter(p => p.available && p.sizes.every(s => s.price > 0));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = n => "PKR " + n.toLocaleString("en-US");
const n = items.length;

box.innerHTML = items.map((p, i) => `<article class="slide theme-${esc(p.theme || "cream")}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${n}">
  <div class="wrap"><div>
    <h2>${esc(p.name)}${p.badge ? `<em class="new">${esc(p.badge)}</em>` : ""}</h2>
    ${p.desc ? `<p class="desc">${esc(p.desc)}</p>` : ""}
    <div class="sizelist">${p.sizes.map(s => `<div class="size"><h3>${esc(s.size)}</h3><span class="price">${fmt(s.price)}</span><p>${esc(s.weight)} pack, serves ${esc(s.serves)}.${s.note ? " " + esc(s.note) : ""}</p></div>`).join("")}</div>
    <div class="sbtns">${p.sizes.map((s, j) => `<a class="btn${j ? " alt" : ""}" href="#order" data-id="${esc(p.id)}" data-size="${esc(s.size)}">Order ${esc(s.size)}</a>`).join("")}</div>
  </div>
  <img class="pic" src="${esc(p.slidePhoto)}" alt="${esc(p.slideAlt || p.name)}" width="900" height="1200"${i ? ' loading="lazy"' : ""}></div></article>`).join("");

box.addEventListener("click", e => {
  const a = e.target.closest("a[data-id]"); if (!a) return;
  document.dispatchEvent(new CustomEvent("roshae:order", { detail: { id: a.dataset.id, size: a.dataset.size } }));
});

if (n < 2) { sec.dataset.theme = (items[0] && items[0].theme) || "cream"; return; }   // one product: no controls, no movement

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const cfg = typeof OFFERINGS !== "undefined" ? OFFERINGS : {};
sec.style.setProperty("--sec", (cfg.seconds || 6) + "s");
ctrl.innerHTML = `<button class="ctl arr" type="button" data-go="-1" aria-label="Previous slide">‹</button><div class="bars">${items.map((p, i) => `<button class="bar" type="button" data-i="${i}" aria-label="Show ${esc(p.name)}"><span class="trk"><span class="fill"></span></span></button>`).join("")}</div><button class="ctl arr" type="button" data-go="1" aria-label="Next slide">›</button><button class="ctl" type="button" id="pp" aria-label="Pause slideshow">❚❚</button>`;
const bars = [...ctrl.querySelectorAll(".bar")], pp = document.getElementById("pp");
let idx = Math.max(0, items.findIndex(p => p.id === cfg.start)), stopped = false, manual = false, moving = false, timer;
const PAUSE_MS = (cfg.pauseSeconds || 20) * 1000;

const label = () => { pp.textContent = stopped ? "▶" : "❚❚"; pp.setAttribute("aria-label", stopped ? "Play slideshow" : "Pause slideshow"); };
const mark = i => {
  idx = i; sec.dataset.theme = items[i].theme || "cream";
  bars.forEach((b, k) => { b.classList.remove("on"); b.setAttribute("aria-current", k === i ? "true" : "false"); if (k === i) { void b.offsetWidth; b.classList.add("on"); } });
};
const go = (i, smooth = true) => {
  i = (i + n) % n; moving = true; mark(i);
  box.scrollTo({ left: i * box.clientWidth, behavior: smooth && !reduce ? "smooth" : "auto" });
  setTimeout(() => { moving = false; }, 700);
};
const setStopped = v => { stopped = v; sec.classList.toggle("stopped", v); label(); };
// after a tap, swipe or bar/arrow click: hold for a while, then carry on by itself
const pauseFor = () => { if (manual) return; setStopped(true); clearTimeout(timer); timer = setTimeout(() => { setStopped(false); mark(idx); }, PAUSE_MS); };

ctrl.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.id === "pp") {                       // play / pause button: pause stays until pressed again
    clearTimeout(timer);
    if (stopped) { manual = false; setStopped(false); mark(idx); } else { manual = true; setStopped(true); }
    return;
  }
  pauseFor();
  if (b.dataset.i) go(+b.dataset.i); else if (b.dataset.go) go(idx + +b.dataset.go);
});
ctrl.addEventListener("animationend", e => { if (!stopped && e.target.classList.contains("fill")) go(idx + 1); });
["touchstart", "pointerdown"].forEach(t => box.addEventListener(t, pauseFor, { passive: true }));
let raf;
box.addEventListener("scroll", () => {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(() => { if (moving) return; const i = Math.round(box.scrollLeft / box.clientWidth); if (i !== idx) mark(i); });
}, { passive: true });
addEventListener("resize", () => box.scrollTo({ left: idx * box.clientWidth, behavior: "auto" }));

if (reduce) { manual = true; setStopped(true); }
label(); requestAnimationFrame(() => go(idx, false));
})();
