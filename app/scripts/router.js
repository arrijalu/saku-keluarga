// Perutean berbasis hash: setiap tampilan punya fungsi render sendiri,
// dipanggil ulang saat hash berubah atau saat keadaan berubah.

import { subscribe, monthSummary, billsOutstanding } from "./state.js";
import { rupiah } from "./money.js";

import { renderRingkasan } from "./views/ringkasan.js";
import { renderKalkulator } from "./views/kalkulator.js";
import { renderPengeluaran } from "./views/pengeluaran.js";
import { renderTabungan } from "./views/tabungan.js";
import { renderTagihan } from "./views/tagihan.js";

const ROUTES = {
  ringkasan: { title: "Ringkasan bulan ini", crumb: "Buku kas rumah tangga", render: renderRingkasan },
  kalkulator: { title: "Kalkulator anggaran", crumb: "Rencana bulan ini", render: renderKalkulator },
  pengeluaran: { title: "Catatan pengeluaran", crumb: "Buku kas November 2026", render: renderPengeluaran },
  tabungan: { title: "Tabungan & target", crumb: "Rencana jangka panjang", render: renderTabungan },
  tagihan: { title: "Tagihan & aturan 50-30-20", crumb: "Kewajiban bulan ini", render: renderTagihan },
};

const DEFAULT_ROUTE = "ringkasan";

const viewEl = document.getElementById("view");
const titleEl = document.getElementById("page-title");
const crumbEl = document.getElementById("crumb");

let current = null;

function routeFromHash() {
  const raw = (location.hash || "").replace(/^#\/?/, "").split("?")[0].trim();
  return ROUTES[raw] ? raw : DEFAULT_ROUTE;
}

export function currentRoute() {
  return current;
}

function render() {
  const route = routeFromHash();
  current = route;
  const def = ROUTES[route];

  titleEl.textContent = def.title;
  crumbEl.textContent = def.crumb;

  for (const link of document.querySelectorAll(".nav a")) {
    const active = link.dataset.route === route;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }

  viewEl.innerHTML = "";
  const node = def.render();
  if (node) viewEl.appendChild(node);
  viewEl.scrollTop = 0;
  updateStrip();
}

export function updateStrip() {
  const s = monthSummary();
  setText("strip-masuk", rupiah(s.income));
  setText("strip-keluar", rupiah(s.spent));
  setText("strip-sisa", rupiah(s.left));
  setText("strip-tagihan", rupiah(s.outstanding));
  setText("side-sisa", rupiah(s.left));

  const sisa = document.getElementById("strip-sisa");
  if (sisa) sisa.classList.toggle("is-down", s.left < 0);

  const tagihan = document.getElementById("strip-tagihan");
  if (tagihan) tagihan.classList.toggle("is-down", billsOutstanding() > 0 && s.spent > s.income);
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

/** Render ulang tampilan aktif tanpa kehilangan fokus isian. */
export function refresh() {
  const active = document.activeElement;
  const focusId = active && active.id ? active.id : null;
  const focusName = active && active.dataset ? active.dataset.line : null;
  const start = active && "selectionStart" in active ? active.selectionStart : null;
  const end = active && "selectionEnd" in active ? active.selectionEnd : null;

  render();

  let restored = null;
  if (focusId) restored = document.getElementById(focusId);
  if (!restored && focusName) {
    restored = viewEl.querySelector(`[data-line="${cssEscape(focusName)}"]`);
  }
  if (restored && typeof restored.focus === "function") {
    restored.focus();
    if (start != null && end != null && "setSelectionRange" in restored) {
      try {
        restored.setSelectionRange(start, end);
      } catch {
        /* bukan input teks */
      }
    }
  }
}

function cssEscape(value) {
  return String(value).replace(/["\\]/g, "\\$&");
}

window.addEventListener("hashchange", render);

subscribe((keys) => {
  updateStrip();
  if (current === "kalkulator" || current === "pengeluaran" || current === "tabungan" || current === "tagihan") {
    return; // tampilan ini memperbarui dirinya sendiri agar fokus tidak hilang
  }
  refresh();
});

if (!location.hash) {
  history.replaceState(null, "", "#/ringkasan");
}

render();
