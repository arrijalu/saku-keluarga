// Tagihan & aturan 50-30-20: tabel tagihan dengan sisa hari dari 28 November 2026,
// pil status, aksi "Tandai lunas", total belum lunas, dan tiga batang amplop.

import { getBills, setBillPaid, billsOutstanding, billStatus, daysFromToday, getIncomeTotal } from "../state.js";
import { rupiah, persen, num } from "../money.js";
import { BUCKETS } from "../data.js";
import { envelopeBar } from "../charts.js";

const MONTH_SHORT = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function tgl(iso) {
  const [, m, d] = String(iso).split("-").map(Number);
  return `${d} ${MONTH_SHORT[(m || 1) - 1]}`;
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const STATUS_TEXT = {
  lunas: "lunas",
  minggu: "minggu ini",
  terlambat: "terlambat",
  akan: "akan datang",
};

export function renderTagihan() {
  const root = document.createElement("div");
  root.className = "stack";

  /* ---- tabel tagihan ---- */
  const panel = document.createElement("section");
  panel.className = "panel";
  panel.innerHTML = `
    <div class="panel-head">
      <h2 class="panel-title">Tagihan rumah tangga</h2>
      <span class="panel-sub">dihitung dari 28 November 2026</span>
    </div>
    <div class="panel-body flush">
      <div class="table-scroll">
        <table class="data">
          <thead>
            <tr>
              <th>Tagihan</th>
              <th>Jatuh tempo</th>
              <th>Sisa hari</th>
              <th class="amount">Jumlah</th>
              <th>Status</th>
              <th class="amount">Aksi</th>
            </tr>
          </thead>
          <tbody id="daftar-tagihan"></tbody>
        </table>
      </div>
    </div>
    <div class="outstanding">
      <div>
        <div class="k">Total belum lunas</div>
        <div class="v" id="total-belum">Rp 0</div>
      </div>
      <div class="small muted" id="info-belum">—</div>
    </div>
  `;
  root.appendChild(panel);

  const tbody = panel.querySelector("#daftar-tagihan");
  const totalEl = panel.querySelector("#total-belum");
  const infoEl = panel.querySelector("#info-belum");

  function drawBills() {
    const bills = getBills();
    tbody.innerHTML = bills
      .map((bill) => {
        const status = billStatus(bill);
        const days = daysFromToday(bill.due);
        const daysClass = status === "terlambat" ? "is-late" : status === "minggu" ? "is-soon" : "";
        const daysText = bill.paid ? "—" : days === 0 ? "hari ini" : days < 0 ? `lewat ${Math.abs(days)}` : `${days} hari`;
        return `
        <tr data-bill="${bill.id}" class="${bill.paid ? "is-paid" : ""}">
          <td>
            <div style="font-weight:600">${esc(bill.name)}</div>
            <div class="muted small">${esc(bill.note)}</div>
          </td>
          <td class="nowrap">${tgl(bill.due)}</td>
          <td class="days-left ${daysClass}">${daysText}</td>
          <td class="amount">${rupiah(bill.amount)}</td>
          <td><span class="pill pill-${status === "akan" ? "none" : status}">${STATUS_TEXT[status]}</span></td>
          <td class="amount">
            ${
              bill.paid
                ? `<button class="btn btn-sm btn-ghost" type="button" data-bayar="${bill.id}" data-paid="0">Batalkan</button>`
                : `<button class="btn btn-sm" type="button" data-bayar="${bill.id}" data-paid="1">Tandai lunas</button>`
            }
          </td>
        </tr>`;
      })
      .join("");

    const outstanding = billsOutstanding();
    const unpaid = bills.filter((b) => !b.paid).length;
    const late = bills.filter((b) => !b.paid && daysFromToday(b.due) < 0).length;
    totalEl.textContent = rupiah(outstanding);
    infoEl.textContent = `${unpaid} tagihan belum lunas${late ? ` · ${late} terlambat` : ""}`;
  }

  tbody.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-bayar]");
    if (!btn) return;
    setBillPaid(btn.dataset.bayar, btn.dataset.paid === "1");
    drawBills();
    updateStripExternal();
  });

  /* ---- amplop 50-30-20 ---- */
  const income = getIncomeTotal();
  const envPanel = document.createElement("section");
  envPanel.className = "panel";

  const envRows = BUCKETS.map((bucket) => {
    const amount = Math.round(income * bucket.pct);
    const label = bucket.id === "need" ? "kebutuhan" : bucket.id === "want" ? "keinginan" : "tabungan";
    return `
      <div class="env-row">
        <div class="env-head">
          <span class="name">${bucket.name}</span>
          <span class="pct">${persen(bucket.pct, 0)} dari pemasukan</span>
        </div>
        <div class="env-head" style="margin-top:-2px">
          <span class="muted small">${label}</span>
          <span class="amt" data-amount="${bucket.id}">${rupiah(amount)}</span>
        </div>
        ${envelopeBar(bucket.pct, bucket.color)}
        <div class="env-note">${rupiah(amount)} per bulan untuk ${label}.</div>
      </div>`;
  }).join("");

  envPanel.innerHTML = `
    <div class="panel-head">
      <h2 class="panel-title">Aturan 50-30-20</h2>
      <span class="panel-sub">dari pemasukan ${rupiah(income)}</span>
    </div>
    <div class="panel-body">
      <div class="envelopes">${envRows}</div>
      <div class="guide">
        <p>
          Setengah pemasukan untuk kebutuhan pokok: belanja dapur, transportasi, pendidikan, kesehatan, dan
          tagihan rumah. Tiga puluh persen untuk keinginan seperti langganan hiburan dan jalan-jalan kecil.
          Dua puluh persen sisanya untuk tabungan, dana darurat, dan membayar utang bila ada.
        </p>
        <p>
          Bila satu amplop terlampaui, ambil dari amplop keinginan lebih dulu, bukan dari tabungan. Aturan ini
          panduan, bukan hukum: yang penting jumlah ketiganya tidak melebihi pemasukan bulan itu.
        </p>
      </div>
    </div>
  `;
  root.appendChild(envPanel);

  drawBills();
  return root;
}

function updateStripExternal() {
  const s = document.getElementById("strip-tagihan");
  if (s) s.textContent = rupiah(billsOutstanding());
  const info = document.getElementById("info-belum");
  if (info) {
    const bills = getBills();
    const unpaid = bills.filter((b) => !b.paid).length;
    info.textContent = `${unpaid} tagihan belum lunas`;
  }
}
