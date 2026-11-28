// Ringkasan bulan ini: empat ubin, donat kategori, daftar batang, dan tiga tagihan terdekat.

import { getExpenses, getIncome, getIncomeTotal, getBudget, expensesByCategory, expensesTotal, nextBills, daysFromToday, monthSummary } from "../state.js";
import { rupiah, persen, ribu } from "../money.js";
import { donutSvg, barWidth } from "../charts.js";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function tgl(iso) {
  const [, m, d] = String(iso).split("-").map(Number);
  return `${d} ${MONTH_NAMES[(m || 1) - 1]}`;
}

function whenLabel(days) {
  if (days === 0) return "jatuh tempo hari ini";
  if (days < 0) return `terlambat ${Math.abs(days)} hari`;
  return `${days} hari lagi`;
}

export function renderRingkasan() {
  const root = document.createElement("div");
  root.className = "stack";

  const income = getIncomeTotal();
  const spent = expensesTotal();
  const left = income - spent;
  const budgetRows = getBudget();
  const saved = budgetRows.find((r) => r.id === "darurat")?.planned ?? 0;
  const byCat = expensesByCategory().sort((a, b) => b.total - a.total);
  const totalCat = byCat.reduce((s, c) => s + c.total, 0);
  const maxCat = byCat.length ? byCat[0].total : 0;
  const bills = nextBills(3);
  const summary = monthSummary();
  const inc = getIncome();

  /* ---- ubin ---- */
  const tiles = document.createElement("section");
  tiles.className = "tiles";
  tiles.setAttribute("aria-label", "Angka utama bulan ini");
  tiles.innerHTML = `
    <a class="tile is-income" href="#/kalkulator" aria-label="Pemasukan — buka kalkulator anggaran">
      <div class="tile-label"><span>Pemasukan</span><span class="tile-go">kalkulator →</span></div>
      <div class="tile-value">${rupiah(income)}</div>
      <div class="tile-foot">Gaji ${rupiah(inc.gaji)} + usaha ${rupiah(inc.usaha)}</div>
    </a>
    <a class="tile is-out" href="#/pengeluaran" aria-label="Pengeluaran — buka catatan pengeluaran">
      <div class="tile-label"><span>Pengeluaran</span><span class="tile-go">catatan →</span></div>
      <div class="tile-value">${rupiah(spent)}</div>
      <div class="tile-foot">${getExpenses().length} catatan · ${persen(income ? spent / income : 0)} dari pemasukan</div>
    </a>
    <a class="tile is-left" href="#/kalkulator" aria-label="Sisa — buka kalkulator anggaran">
      <div class="tile-label"><span>Sisa</span><span class="tile-go">anggaran →</span></div>
      <div class="tile-value ${left < 0 ? "is-negative" : ""}" id="tile-sisa">${rupiah(left)}</div>
      <div class="tile-foot">${left < 0 ? "Melebihi pemasukan bulan ini" : "Belum terpakai sampai akhir bulan"}</div>
    </a>
    <a class="tile is-save" href="#/tabungan" aria-label="Tabungan — buka tabungan dan target">
      <div class="tile-label"><span>Tabungan</span><span class="tile-go">target →</span></div>
      <div class="tile-value">${rupiah(saved)}</div>
      <div class="tile-foot">Rencana dana darurat bulan ini</div>
    </a>
  `;
  root.appendChild(tiles);

  /* ---- donat + daftar kategori ---- */
  const grid = document.createElement("div");
  grid.className = "grid-2";

  const donutPanel = document.createElement("section");
  donutPanel.className = "panel";
  const legendRows = byCat
    .map(
      (c) => `
      <div class="legend-row">
        <span class="legend-dot" style="background:${c.color}"></span>
        <span class="legend-name">${c.name}</span>
        <span class="legend-amt">${rupiah(c.total)}</span>
      </div>`,
    )
    .join("");

  donutPanel.innerHTML = `
    <div class="panel-head">
      <h2 class="panel-title">Pengeluaran per kategori</h2>
      <span class="panel-sub">${byCat.length} kategori aktif</span>
    </div>
    <div class="panel-body">
      <div class="donut-wrap">
        ${donutSvg(byCat, { centerValue: ribu(totalCat), centerLabel: "total Nov" })}
        <div class="donut-legend">${legendRows || '<p class="muted small">Belum ada pengeluaran.</p>'}</div>
      </div>
    </div>
  `;
  grid.appendChild(donutPanel);

  const barPanel = document.createElement("section");
  barPanel.className = "panel";
  const bars = byCat
    .map((c) => {
      const share = totalCat ? c.total / totalCat : 0;
      return `
      <div class="bar-row">
        <div class="bar-name">
          <span class="legend-dot" style="background:${c.color}"></span>
          <span>${c.name}</span>
        </div>
        <div class="bar-track"><div class="bar-fill" style="width:${barWidth(c.total, maxCat)}%;background:${c.color}"></div></div>
        <div class="bar-amt">${rupiah(c.total)}<div class="bar-share">${persen(share)}</div></div>
      </div>`;
    })
    .join("");

  barPanel.innerHTML = `
    <div class="panel-head">
      <h2 class="panel-title">Porsi tiap kategori</h2>
      <span class="panel-sub">terbesar: ${byCat.length ? byCat[0].name : "—"}</span>
    </div>
    <div class="panel-body">
      <div class="bars">${bars || '<p class="muted small">Belum ada pengeluaran bulan ini.</p>'}</div>
    </div>
  `;
  grid.appendChild(barPanel);
  root.appendChild(grid);

  /* ---- tiga tagihan terdekat ---- */
  const billPanel = document.createElement("section");
  billPanel.className = "panel";
  const billRows = bills
    .map((b) => {
      const d = daysFromToday(b.due);
      const late = d < 0;
      return `
      <div class="bill-item">
        <div>
          <div class="bill-name">${b.name}</div>
          <div class="bill-meta">jatuh tempo ${tgl(b.due)}</div>
        </div>
        <div class="bill-amt">${rupiah(b.amount)}</div>
        <div class="bill-when ${late ? "days-left is-late" : ""}">${whenLabel(d)} · sisa tagihan belum lunas ${rupiah(summary.outstanding)}</div>
      </div>`;
    })
    .join("");

  billPanel.innerHTML = `
    <div class="panel-head">
      <h2 class="panel-title">Tiga tagihan terdekat</h2>
      <a class="panel-sub" href="#/tagihan">lihat semua tagihan →</a>
    </div>
    <div class="panel-body">
      <div class="bill-list">${billRows || '<p class="muted small">Semua tagihan sudah lunas.</p>'}</div>
    </div>
  `;
  root.appendChild(billPanel);

  return root;
}
