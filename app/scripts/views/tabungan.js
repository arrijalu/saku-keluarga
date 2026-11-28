// Tabungan & target: tiga kartu target dengan cincin kemajuan, setoran bulanan
// yang dibutuhkan, dan baris setor cepat yang menggerakkan cincin.

import { getGoals, depositGoal, goalProgress, goalMonthlySetoran, daysFromToday } from "../state.js";
import { rupiah, persen, parseUang, num } from "../money.js";
import { ringSvg } from "../charts.js";

const MONTH_NAMES = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function tanggalPanjang(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  if (!y) return iso;
  return `${d} ${MONTH_NAMES[(m || 1) - 1]} ${y}`;
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function renderTabungan() {
  const root = document.createElement("div");
  root.className = "stack";

  const goals = getGoals();
  const totalTarget = goals.reduce((s, g) => s + num(g.target), 0);
  const totalSaved = goals.reduce((s, g) => s + num(g.saved), 0);

  /* ---- ringkasan di atas ---- */
  const head = document.createElement("section");
  head.className = "panel";
  head.innerHTML = `
    <div class="panel-head">
      <h2 class="panel-title">Tiga target keluarga</h2>
      <span class="panel-sub">cincin terisi saat setoran masuk</span>
    </div>
    <div class="panel-body">
      <div class="goal-meta" style="border-top:0;padding-top:0">
        <div><div class="k">Total terkumpul</div><div class="v" id="total-terkumpul">${rupiah(totalSaved)}</div></div>
        <div><div class="k">Total target</div><div class="v" id="total-target">${rupiah(totalTarget)}</div></div>
        <div><div class="k">Kemajuan keseluruhan</div><div class="v" id="kemajuan-total">${persen(totalTarget ? totalSaved / totalTarget : 0)}</div></div>
        <div><div class="k">Kurang</div><div class="v" id="kurang-total">${rupiah(Math.max(0, totalTarget - totalSaved))}</div></div>
      </div>
    </div>
  `;
  root.appendChild(head);

  /* ---- kartu target ---- */
  const grid = document.createElement("div");
  grid.className = "grid-3";

  goals.forEach((goal, index) => {
    const progress = goalProgress(goal);
    const setoran = goalMonthlySetoran(goal);
    const sisaHari = daysFromToday(goal.deadline);
    const sisaBulan = Math.max(1, Math.ceil(sisaHari / 30));
    const remaining = Math.max(0, num(goal.target) - num(goal.saved));
    const inputId = index === 0 ? "setor-jumlah" : `setor-jumlah-${goal.id}`;
    const buttonId = index === 0 ? "setor" : `setor-${goal.id}`;

    const card = document.createElement("article");
    card.className = "panel goal-card";
    card.dataset.goal = goal.id;
    card.innerHTML = `
      <div class="goal-top">
        <div class="ring-host" data-ring="${goal.id}">
          ${ringSvg(progress, persen(progress, 0), { ariaLabel: `Kemajuan ${goal.name}` })}
        </div>
        <div>
          <h3 class="goal-name">${esc(goal.name)}</h3>
          <div class="goal-amount">
            <strong data-saved="${goal.id}">${rupiah(goal.saved)}</strong>
            <span class="muted">dari ${rupiah(goal.target)}</span>
          </div>
          <div class="small muted" data-remaining="${goal.id}">sisa ${rupiah(remaining)}</div>
        </div>
      </div>
      <div class="goal-meta">
        <div>
          <div class="k">Setoran per bulan</div>
          <div class="v" data-setoran="${goal.id}">${rupiah(setoran)}</div>
        </div>
        <div>
          <div class="k">Tenggat</div>
          <div class="v">${tanggalPanjang(goal.deadline)}</div>
        </div>
      </div>
      <p class="muted small">${esc(goal.note)} · ${sisaBulan} bulan lagi (${sisaHari} hari).</p>
      <div class="deposit-row">
        <input type="text" id="${inputId}" class="input-amount" inputmode="numeric" placeholder="mis. 500.000" aria-label="Jumlah setor untuk ${esc(goal.name)}" />
        <button class="btn btn-primary btn-sm" type="button" id="${buttonId}" data-setor="${goal.id}">Setor</button>
      </div>
      <div class="small" data-pesan="${goal.id}" role="status"></div>
    `;
    grid.appendChild(card);
  });

  root.appendChild(grid);

  /* ---- catatan ---- */
  const note = document.createElement("section");
  note.className = "panel";
  note.innerHTML = `
    <div class="panel-head">
      <h2 class="panel-title">Cara membaca</h2>
    </div>
    <div class="panel-body">
      <p class="small" style="color:var(--ink-2);line-height:1.65">
        Setoran per bulan dihitung dari sisa target dibagi jumlah bulan menuju tenggat, dibulatkan ke atas
        per seribu rupiah. Bila setoran bulan ini lebih kecil, tenggat ikut mundur. Semua setoran hanya
        dicatat di peramban ini.
      </p>
    </div>
  `;
  root.appendChild(note);

  function handleDeposit(goalId, inputEl, pesanEl) {
    const amount = parseUang(inputEl.value);
    if (amount <= 0) {
      pesanEl.innerHTML = `<span style="color:var(--danger)">Isi jumlah setoran lebih dari nol.</span>`;
      inputEl.focus();
      return;
    }
    depositGoal(goalId, amount);
    pesanEl.innerHTML = `<span style="color:var(--teal-deep)">Tersimpan ${rupiah(amount)}.</span>`;
    inputEl.value = "";
    refreshCard(goalId);
    refreshTotals();
  }

  function refreshCard(goalId) {
    const goal = getGoals().find((g) => g.id === goalId);
    if (!goal) return;
    const card = root.querySelector(`[data-goal="${goalId}"]`);
    if (!card) return;
    const progress = goalProgress(goal);
    const ringHost = card.querySelector(`[data-ring="${goalId}"]`);
    if (ringHost) ringHost.innerHTML = ringSvg(progress, persen(progress, 0), { ariaLabel: `Kemajuan ${goal.name}` });
    const savedEl = card.querySelector(`[data-saved="${goalId}"]`);
    if (savedEl) savedEl.textContent = rupiah(goal.saved);
    const remEl = card.querySelector(`[data-remaining="${goalId}"]`);
    if (remEl) remEl.textContent = `sisa ${rupiah(Math.max(0, num(goal.target) - num(goal.saved)))}`;
    const setoranEl = card.querySelector(`[data-setoran="${goalId}"]`);
    if (setoranEl) setoranEl.textContent = rupiah(goalMonthlySetoran(goal));
  }

  function refreshTotals() {
    const gs = getGoals();
    const target = gs.reduce((s, g) => s + num(g.target), 0);
    const saved = gs.reduce((s, g) => s + num(g.saved), 0);
    const set = (id, text) => {
      const el = head.querySelector(id);
      if (el) el.textContent = text;
    };
    set("#total-terkumpul", rupiah(saved));
    set("#total-target", rupiah(target));
    set("#kemajuan-total", persen(target ? saved / target : 0));
    set("#kurang-total", rupiah(Math.max(0, target - saved)));
  }

  for (const card of grid.querySelectorAll("[data-goal]")) {
    const goalId = card.dataset.goal;
    const button = card.querySelector("[data-setor]");
    const input = card.querySelector("input");
    const pesanEl = card.querySelector("[data-pesan]");
    if (!button || !input) continue;
    button.addEventListener("click", () => handleDeposit(goalId, input, pesanEl));
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        handleDeposit(goalId, input, pesanEl);
      }
    });
  }

  return root;
}
