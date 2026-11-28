// Catatan pengeluaran: formulir tambah baris, tabel padat November 2026,
// jumlah yang bisa disunting di tempat, hapus per baris, dan donat yang digambar ulang.

import {
  getExpenses,
  addExpense,
  updateExpenseAmount,
  removeExpense,
  expensesTotal,
  expensesByCategory,
} from "../state.js";
import { rupiah, persen, parseUang, num } from "../money.js";
import { CATEGORIES, TODAY } from "../data.js";
import { donutSvg } from "../charts.js";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function tgl(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  if (!y) return iso;
  return `${d} ${MONTH_NAMES[(m || 1) - 1]} ${y}`;
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderPengeluaran() {
  const root = document.createElement("div");
  root.className = "stack";

  /* ---- formulir tambah ---- */
  const formPanel = document.createElement("section");
  formPanel.className = "panel";
  const options = CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join("");
  formPanel.innerHTML = `
    <div class="panel-head">
      <h2 class="panel-title">Tambah pengeluaran</h2>
      <span class="panel-sub">tekan Tambah, langsung masuk tabel</span>
    </div>
    <div class="panel-body">
      <form class="add-row" id="form-tambah" novalidate>
        <div class="field">
          <label for="tanggal">Tanggal</label>
          <input type="date" id="tanggal" value="${TODAY}" />
        </div>
        <div class="field">
          <label for="kategori">Kategori</label>
          <select id="kategori">${options}</select>
        </div>
        <div class="field field-grow">
          <label for="keterangan">Keterangan</label>
          <input type="text" id="keterangan" placeholder="mis. belanja sayur di pasar" maxlength="80" />
        </div>
        <div class="field">
          <label for="jumlah">Jumlah (Rp)</label>
          <input type="text" id="jumlah" class="input-amount" inputmode="numeric" placeholder="75.000" />
        </div>
        <div class="field">
          <label class="sr-only" for="tambah">Tambah</label>
          <button class="btn btn-primary" id="tambah" type="submit">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
            Tambah
          </button>
        </div>
      </form>
      <div id="form-pesan"></div>
    </div>
  `;
  root.appendChild(formPanel);

  /* ---- donat + total ---- */
  const grid = document.createElement("div");
  grid.className = "grid-2";

  const donutPanel = document.createElement("section");
  donutPanel.className = "panel";
  donutPanel.innerHTML = `
    <div class="panel-head">
      <h2 class="panel-title">Sebaran pengeluaran</h2>
      <span class="panel-sub">diperbarui setiap perubahan</span>
    </div>
    <div class="panel-body">
      <div id="donat-pengeluaran"></div>
    </div>
  `;
  grid.appendChild(donutPanel);

  const totalPanel = document.createElement("section");
  totalPanel.className = "panel";
  totalPanel.innerHTML = `
    <div class="panel-head">
      <h2 class="panel-title">Angka ringkas</h2>
      <span class="panel-sub">November 2026</span>
    </div>
    <div class="panel-body">
      <div class="goal-meta" style="border-top:0;padding-top:0">
        <div><div class="k">Jumlah catatan</div><div class="v" id="jumlah-catatan">0</div></div>
        <div><div class="k">Total pengeluaran</div><div class="v" id="total-pengeluaran">Rp 0</div></div>
        <div><div class="k">Rata-rata per catatan</div><div class="v" id="rata-catatan">Rp 0</div></div>
        <div><div class="k">Kategori terbesar</div><div class="v" id="kategori-terbesar">—</div></div>
      </div>
      <p class="muted small" style="margin-top:12px">
        Klik angka pada kolom Jumlah untuk mengubahnya. Tanda silang di kanan menghapus baris.
      </p>
    </div>
  `;
  grid.appendChild(totalPanel);
  root.appendChild(grid);

  /* ---- tabel ---- */
  const tablePanel = document.createElement("section");
  tablePanel.className = "panel";
  tablePanel.innerHTML = `
    <div class="panel-head">
      <h2 class="panel-title">Catatan November 2026</h2>
      <span class="panel-sub" id="tabel-sub">20 baris</span>
    </div>
    <div class="panel-body flush">
      <div class="table-scroll">
        <table class="data">
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Kategori</th>
              <th>Keterangan</th>
              <th class="amount">Jumlah</th>
              <th class="amount">Porsi</th>
              <th><span class="sr-only">Aksi</span></th>
            </tr>
          </thead>
          <tbody id="daftar"></tbody>
          <tfoot>
            <tr>
              <td colspan="3">Total pengeluaran</td>
              <td class="amount" id="total-kaki">Rp 0</td>
              <td class="amount" id="porsi-kaki">100%</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;
  root.appendChild(tablePanel);

  const tbody = tablePanel.querySelector("#daftar");
  const subEl = tablePanel.querySelector("#tabel-sub");
  const form = formPanel.querySelector("#form-tambah");
  const pesan = formPanel.querySelector("#form-pesan");
  const donutHost = donutPanel.querySelector("#donat-pengeluaran");

  function drawRows() {
    const rows = getExpenses().slice().sort((a, b) => {
      if (a.date === b.date) return 0;
      return a.date < b.date ? -1 : 1;
    });
    const total = expensesTotal(rows);
    const maxCat = new Map(expensesByCategory(rows).map((c) => [c.id, c.total]));

    tbody.innerHTML = rows
      .map((row) => {
        const cat = CATEGORIES.find((c) => c.id === row.category) || { name: "Lain-lain", color: "#94a3b8" };
        const share = total ? num(row.amount) / total : 0;
        return `
        <tr data-id="${row.id}">
          <td class="nowrap muted small">${tgl(row.date)}</td>
          <td class="nowrap">
            <span class="legend-dot" style="background:${cat.color};display:inline-block;margin-right:5px"></span>${cat.name}
          </td>
          <td>${esc(row.note)}</td>
          <td class="amount">
            <input type="text" class="input-amount exp-amount" data-id="${row.id}" inputmode="numeric"
              aria-label="Jumlah ${esc(row.note)}" value="${num(row.amount)}"
              style="width:118px;margin-left:auto;padding:3px 6px;font-size:12.5px;text-align:right;border-color:transparent;background:#f8fafb" />
          </td>
          <td class="amount muted small">${persen(share)}</td>
          <td class="amount">
            <button class="btn btn-ghost" type="button" data-hapus="${row.id}" aria-label="Hapus ${esc(row.note)}" title="Hapus baris">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
            </button>
          </td>
        </tr>`;
      })
      .join("");

    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="6"><div class="empty">Belum ada catatan. Tambahkan pengeluaran pertama di atas.</div></td></tr>`;
    }

    subEl.textContent = `${rows.length} baris`;
    tablePanel.querySelector("#total-kaki").textContent = rupiah(total);
    tablePanel.querySelector("#porsi-kaki").textContent = "100%";
    totalPanel.querySelector("#jumlah-catatan").textContent = String(rows.length);
    totalPanel.querySelector("#total-pengeluaran").textContent = rupiah(total);
    totalPanel.querySelector("#rata-catatan").textContent = rupiah(rows.length ? total / rows.length : 0);

    const biggest = [...maxCat.entries()].sort((a, b) => b[1] - a[1])[0];
    totalPanel.querySelector("#kategori-terbesar").textContent = biggest
      ? `${CATEGORIES.find((c) => c.id === biggest[0])?.name ?? "Lain-lain"}`
      : "—";

    const byCat = expensesByCategory(rows).sort((a, b) => b.total - a.total);
    donutHost.innerHTML = `
      <div class="donut-wrap">
        ${donutSvg(byCat, { centerLabel: "November", ariaLabel: "Sebaran pengeluaran November" })}
        <div class="donut-legend">
          ${byCat
            .slice(0, 6)
            .map(
              (c) => `
            <div class="legend-row">
              <span class="legend-dot" style="background:${c.color}"></span>
              <span class="legend-name">${c.name}</span>
              <span class="legend-amt">${rupiah(c.total)}</span>
            </div>`,
            )
            .join("") || '<p class="muted small">Belum ada data.</p>'}
        </div>
      </div>`;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const amount = parseUang(form.querySelector("#jumlah").value);
    const note = form.querySelector("#keterangan").value.trim();
    if (amount <= 0) {
      pesan.innerHTML = `<div class="form-error">Jumlah harus lebih dari nol. Contoh: 75.000.</div>`;
      form.querySelector("#jumlah").focus();
      return;
    }
    addExpense({
      date: form.querySelector("#tanggal").value || TODAY,
      category: form.querySelector("#kategori").value,
      note: note || "Pengeluaran",
      amount,
    });
    pesan.innerHTML = "";
    form.querySelector("#jumlah").value = "";
    form.querySelector("#keterangan").value = "";
    drawRows();
  });

  tbody.addEventListener("change", (event) => {
    const input = event.target.closest(".exp-amount");
    if (!input) return;
    const value = parseUang(input.value);
    updateExpenseAmount(input.dataset.id, value);
    drawRows();
  });

  tbody.addEventListener("input", (event) => {
    const input = event.target.closest(".exp-amount");
    if (!input) return;
    const total = expensesTotal();
    const rows = getExpenses();
    const row = rows.find((r) => r.id === input.dataset.id);
    if (!row) return;
    const pending = parseUang(input.value);
    const nextTotal = total - num(row.amount) + pending;
    const foot = tablePanel.querySelector("#total-kaki");
    if (foot) foot.textContent = rupiah(nextTotal);
  });

  tbody.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-hapus]");
    if (!btn) return;
    removeExpense(btn.dataset.hapus);
    drawRows();
  });

  drawRows();
  return root;
}
