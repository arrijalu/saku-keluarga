// Kalkulator anggaran: 9 baris rencana yang bisa diisi, total dihitung ulang
// pada setiap ketikan, dan peringatan merah bila rencana melebihi pemasukan.

import { getBudget, setBudgetAmount, getIncome, setIncome, getIncomeTotal, expensesByCategory } from "../state.js";
import { rupiah, persen, parseUang, num } from "../money.js";
import { categoryById } from "../data.js";

export function renderKalkulator() {
  const root = document.createElement("div");
  root.className = "stack";

  const rows = getBudget();
  const spentByCat = new Map(expensesByCategory().map((c) => [c.id, c.total]));
  const income = getIncomeTotal();

  /* ---- pemasukan ---- */
  const incomePanel = document.createElement("section");
  incomePanel.className = "panel";
  incomePanel.innerHTML = `
    <div class="panel-head">
      <h2 class="panel-title">Pemasukan bulan ini</h2>
      <span class="panel-sub">dipakai sebagai batas rencana</span>
    </div>
    <div class="panel-body">
      <div class="income-row">
        <div class="field">
          <label for="gaji">Gaji</label>
          <input type="text" id="gaji" class="input-amount" inputmode="numeric" value="${num(getIncome().gaji)}" />
        </div>
        <div class="field">
          <label for="usaha">Usaha sampingan</label>
          <input type="text" id="usaha" class="input-amount" inputmode="numeric" value="${num(getIncome().usaha)}" />
        </div>
      </div>
      <div class="income-total">
        <span class="muted">Total pemasukan</span>
        <strong id="income-total">${rupiah(income)}</strong>
      </div>
    </div>
  `;
  root.appendChild(incomePanel);

  /* ---- tabel rencana ---- */
  const planPanel = document.createElement("section");
  planPanel.className = "panel";
  const bodyRows = rows
    .map((row) => {
      const cat = categoryById(row.id);
      const real = spentByCat.get(row.id) || 0;
      return `
      <tr data-row="${row.id}">
        <td class="line-name">
          <span class="legend-dot" style="background:${cat.color};display:inline-block;margin-right:6px"></span>${row.name}
        </td>
        <td class="muted small nowrap" data-real="${row.id}">${rupiah(real)}</td>
        <td class="amount">
          <input type="text" class="budget-input input-amount" data-line="${row.id}" inputmode="numeric" aria-label="Rencana ${row.name}" value="${num(row.planned)}" />
        </td>
        <td class="amount muted small" data-share="${row.id}">${persen(income ? num(row.planned) / income : 0)}</td>
      </tr>`;
    })
    .join("");

  planPanel.innerHTML = `
    <div class="panel-head">
      <h2 class="panel-title">Rencana per baris</h2>
      <span class="panel-sub">isi angka, total menyesuaikan sendiri</span>
    </div>
    <div class="panel-body flush">
      <div class="table-scroll">
        <table class="data budget">
          <thead>
            <tr>
              <th>Baris anggaran</th>
              <th>Terpakai</th>
              <th class="amount">Rencana</th>
              <th class="amount">Porsi</th>
            </tr>
          </thead>
          <tbody id="budget-rows">${bodyRows}</tbody>
        </table>
      </div>
    </div>
    <div class="budget-total">
      <div class="sum-cell">
        <div class="k">Total rencana</div>
        <div class="v" id="total-rencana">${rupiah(totalPlanned(rows))}</div>
      </div>
      <div class="sum-cell">
        <div class="k">Sisa dari pemasukan</div>
        <div class="v" id="sisa-rencana">${rupiah(income - totalPlanned(rows))}</div>
      </div>
      <div class="sum-cell">
        <div class="k">Porsi pemasukan</div>
        <div class="v" id="porsi-rencana">${persen(income ? totalPlanned(rows) / income : 0)}</div>
      </div>
    </div>
    <div class="panel-body" style="padding-top:0">
      <div id="peringatan-lebih"></div>
      <p class="muted small" style="margin-top:10px">
        Baris "Terpakai" adalah pengeluaran nyata yang sudah tercatat di catatan November. Selisihnya
        adalah ruang yang masih tersedia di baris itu.
      </p>
    </div>
  `;
  root.appendChild(planPanel);

  const totalEl = planPanel.querySelector("#total-rencana");
  const sisaEl = planPanel.querySelector("#sisa-rencana");
  const porsiEl = planPanel.querySelector("#porsi-rencana");
  const warnEl = planPanel.querySelector("#peringatan-lebih");
  const incomeTotalEl = incomePanel.querySelector("#income-total");

  function recompute() {
    const planned = getBudget().reduce((s, r) => s + num(r.planned), 0);
    const inc = getIncomeTotal();
    const sisa = inc - planned;
    totalEl.textContent = rupiah(planned);
    sisaEl.textContent = rupiah(sisa);
    sisaEl.classList.toggle("over", sisa < 0);
    porsiEl.textContent = persen(inc ? planned / inc : 0);
    porsiEl.classList.toggle("over", planned > inc);
    incomeTotalEl.textContent = rupiah(inc);

    for (const row of getBudget()) {
      const share = planPanel.querySelector(`[data-share="${row.id}"]`);
      if (share) share.textContent = persen(inc ? num(row.planned) / inc : 0);
    }

    if (sisa < 0) {
      warnEl.innerHTML = `
        <div class="alert" role="status">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">
            <path d="M12 8v5M12 16.5v.01" /><path d="M10.3 4.3 3.5 16a1.8 1.8 0 0 0 1.6 2.7h13.8a1.8 1.8 0 0 0 1.6-2.7L13.7 4.3a1.9 1.9 0 0 0-3.4 0Z" />
          </svg>
          <span>Melebihi pemasukan sebesar ${rupiah(Math.abs(sisa))}. Kurangi salah satu baris atau tambah pemasukan.</span>
        </div>`;
    } else {
      warnEl.innerHTML = "";
    }
  }

  incomePanel.querySelector("#gaji").addEventListener("input", (event) => {
    setIncome({ gaji: parseUang(event.target.value) });
    recompute();
  });
  incomePanel.querySelector("#usaha").addEventListener("input", (event) => {
    setIncome({ usaha: parseUang(event.target.value) });
    recompute();
  });

  for (const input of planPanel.querySelectorAll(".budget-input")) {
    input.addEventListener("input", (event) => {
      const id = event.target.dataset.line;
      const value = parseUang(event.target.value);
      setBudgetAmount(id, value);
      recompute();
    });
  }

  recompute();
  return root;
}

function totalPlanned(rows) {
  return rows.reduce((s, r) => s + num(r.planned), 0);
}
