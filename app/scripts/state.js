// Keadaan rumah tangga: disimpan di localStorage dengan awalan "sk.",
// diisi data contoh pada kunjungan pertama, dan memberi tahu tampilan saat berubah.

import {
  seedIncome,
  seedExpenses,
  seedBudget,
  seedGoals,
  seedBills,
  TODAY,
  CATEGORIES,
} from "./data.js";
import { num } from "./money.js";

const KEYS = {
  income: "sk.income",
  expenses: "sk.expenses",
  budget: "sk.budget",
  goals: "sk.goals",
  bills: "sk.bills",
  version: "sk.version",
};

const VERSION = "3";

const listeners = new Set();

/* ---------- penyimpanan mentah ---------- */

function readRaw(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeRaw(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* penyimpanan penuh atau diblokir: tampilan tetap jalan di memori */
  }
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

/* ---------- penyemaian ---------- */

function ensureSeed() {
  const version = readRaw(KEYS.version);
  const stale = version !== VERSION;
  if (stale) {
    writeRaw(KEYS.income, clone(seedIncome));
    writeRaw(KEYS.expenses, clone(seedExpenses));
    writeRaw(KEYS.budget, clone(seedBudget));
    writeRaw(KEYS.goals, clone(seedGoals));
    writeRaw(KEYS.bills, clone(seedBills));
    writeRaw(KEYS.version, VERSION);
    return;
  }
  for (const [key, seed] of [
    [KEYS.income, seedIncome],
    [KEYS.expenses, seedExpenses],
    [KEYS.budget, seedBudget],
    [KEYS.goals, seedGoals],
    [KEYS.bills, seedBills],
  ]) {
    if (readRaw(key) == null) writeRaw(key, clone(seed));
  }
}

ensureSeed();

/* ---------- pembacaan ---------- */

// Bila kunci hilang (mis. penyimpanan dibersihkan di tengah sesi), isi lagi
// dari data contoh supaya tampilan tidak pernah kosong tanpa alasan.
function readList(key, seed) {
  const v = readRaw(key);
  if (Array.isArray(v)) return v;
  writeRaw(key, clone(seed));
  return clone(seed);
}

export function getIncome() {
  const v = readRaw(KEYS.income);
  if (!v || typeof v !== "object") {
    writeRaw(KEYS.income, clone(seedIncome));
    return { ...seedIncome };
  }
  return { gaji: num(v.gaji), usaha: num(v.usaha) };
}

export function getIncomeTotal() {
  const inc = getIncome();
  return num(inc.gaji) + num(inc.usaha);
}

export function getExpenses() {
  return readList(KEYS.expenses, seedExpenses);
}

export function getBudget() {
  return readList(KEYS.budget, seedBudget);
}

export function getGoals() {
  return readList(KEYS.goals, seedGoals);
}

export function getBills() {
  return readList(KEYS.bills, seedBills);
}

/* ---------- perubahan ---------- */

function notify(keys) {
  for (const fn of listeners) {
    try {
      fn(keys);
    } catch (err) {
      console.error(err);
    }
  }
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setIncome(patch) {
  const next = { ...getIncome(), ...patch };
  next.gaji = Math.max(0, num(next.gaji));
  next.usaha = Math.max(0, num(next.usaha));
  writeRaw(KEYS.income, next);
  notify(["income"]);
  return next;
}

export function setBudgetAmount(id, planned) {
  const rows = getBudget().map((row) =>
    row.id === id ? { ...row, planned: Math.max(0, num(planned)) } : row,
  );
  writeRaw(KEYS.budget, rows);
  notify(["budget"]);
  return rows;
}

let expenseSeq = 0;

export function addExpense({ date, category, note, amount }) {
  const rows = getExpenses();
  expenseSeq += 1;
  const row = {
    id: `e-${Date.now().toString(36)}-${expenseSeq}`,
    date: String(date || TODAY).slice(0, 10),
    category: String(category || "lain"),
    note: String(note || "").trim() || "Pengeluaran",
    amount: Math.max(0, num(amount)),
  };
  rows.push(row);
  writeRaw(KEYS.expenses, rows);
  notify(["expenses"]);
  return row;
}

export function updateExpenseAmount(id, amount) {
  const rows = getExpenses().map((row) =>
    row.id === id ? { ...row, amount: Math.max(0, num(amount)) } : row,
  );
  writeRaw(KEYS.expenses, rows);
  notify(["expenses"]);
  return rows;
}

export function removeExpense(id) {
  const rows = getExpenses().filter((row) => row.id !== id);
  writeRaw(KEYS.expenses, rows);
  notify(["expenses"]);
  return rows;
}

export function depositGoal(id, amount) {
  const add = Math.max(0, num(amount));
  const rows = getGoals().map((row) => {
    if (row.id !== id) return row;
    const saved = Math.min(num(row.target), num(row.saved) + add);
    return { ...row, saved };
  });
  writeRaw(KEYS.goals, rows);
  notify(["goals"]);
  return rows;
}

export function setBillPaid(id, paid) {
  const rows = getBills().map((row) => (row.id === id ? { ...row, paid: Boolean(paid) } : row));
  writeRaw(KEYS.bills, rows);
  notify(["bills"]);
  return rows;
}

export function resetAll() {
  for (const key of Object.values(KEYS)) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* abaikan */
    }
  }
  ensureSeed();
  notify(["all"]);
}

/* ---------- turunan ---------- */

export function expensesTotal(rows = getExpenses()) {
  return rows.reduce((sum, row) => sum + num(row.amount), 0);
}

export function expensesByCategory(rows = getExpenses()) {
  const map = new Map();
  for (const row of rows) {
    map.set(row.category, (map.get(row.category) || 0) + num(row.amount));
  }
  return CATEGORIES.map((cat) => ({
    ...cat,
    total: map.get(cat.id) || 0,
  })).filter((cat) => cat.total > 0);
}

export function budgetTotal(rows = getBudget()) {
  return rows.reduce((sum, row) => sum + num(row.planned), 0);
}

export function billsOutstanding(rows = getBills()) {
  return rows.filter((row) => !row.paid).reduce((sum, row) => sum + num(row.amount), 0);
}

/** Selisih hari dari tanggal tetap 28 Nov 2026 (negatif = sudah lewat). */
export function daysFromToday(dateStr) {
  const today = Date.UTC(2026, 10, 28);
  const parts = String(dateStr).split("-").map(Number);
  const target = Date.UTC(parts[0], (parts[1] || 1) - 1, parts[2] || 1);
  return Math.round((target - today) / 86400000);
}

export function billStatus(bill) {
  if (bill.paid) return "lunas";
  const d = daysFromToday(bill.due);
  if (d < 0) return "terlambat";
  if (d <= 7) return "minggu";
  return "akan";
}

export function goalMonthlySetoran(goal) {
  const remaining = Math.max(0, num(goal.target) - num(goal.saved));
  if (remaining <= 0) return 0;
  const months = Math.max(1, Math.ceil(daysFromToday(goal.deadline) / 30));
  return Math.ceil(remaining / months / 1000) * 1000;
}

export function goalProgress(goal) {
  if (!num(goal.target)) return 0;
  return Math.min(1, num(goal.saved) / num(goal.target));
}

export function nextBills(count = 3) {
  return getBills()
    .filter((b) => !b.paid)
    .sort((a, b) => daysFromToday(a.due) - daysFromToday(b.due))
    .slice(0, count);
}

export function monthSummary() {
  const income = getIncomeTotal();
  const spent = expensesTotal();
  const saved = getBudget().find((row) => row.id === "darurat")?.planned ?? 0;
  return {
    income,
    spent,
    left: income - spent,
    saved,
    outstanding: billsOutstanding(),
  };
}
