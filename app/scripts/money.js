// Uang: format Rupiah, bentuk pendek untuk grafik, dan pembacaan isian pengguna.

const id = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** 8450000 -> "Rp 8.450.000" */
export function rupiah(n) {
  const v = Math.round(Number(n) || 0);
  const sign = v < 0 ? "-" : "";
  return `${sign}Rp ${id.format(Math.abs(v))}`;
}

/** 8450000 -> "8.450.000" tanpa awalan Rp. */
export function angka(n) {
  const v = Math.round(Number(n) || 0);
  return `${v < 0 ? "-" : ""}${id.format(Math.abs(v))}`;
}

/** Bentuk pendek untuk sumbu/legenda grafik: 8450000 -> "8,45 jt". */
export function ribu(n) {
  const v = Number(n) || 0;
  const abs = Math.abs(v);
  if (abs >= 1_000_000_000) return `${desimal(v / 1_000_000_000)} m`;
  if (abs >= 1_000_000) return `${desimal(v / 1_000_000)} jt`;
  if (abs >= 1_000) return `${desimal(v / 1_000)} rb`;
  return id.format(v);
}

function desimal(x) {
  return new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(x);
}

/** Persen dengan satu desimal bila perlu: 0.5123 -> "51,2%" */
export function persen(x, digits = 1) {
  const v = Number.isFinite(x) ? x * 100 : 0;
  return `${new Intl.NumberFormat("id-ID", { maximumFractionDigits: digits }).format(v)}%`;
}

/**
 * Membaca isian pengguna: "1.250.000", "1250000", "Rp 75.000", "1,5jt" -> angka.
 * Mengembalikan 0 untuk isian kosong atau tak terbaca.
 */
export function parseUang(input) {
  if (typeof input === "number") return Number.isFinite(input) ? Math.round(input) : 0;
  if (input == null) return 0;
  let s = String(input).trim().toLowerCase();
  if (!s) return 0;
  s = s.replace(/rp\.?/g, "").replace(/\s+/g, "");
  let factor = 1;
  if (/(jt|juta)$/.test(s)) {
    factor = 1_000_000;
    s = s.replace(/(jt|juta)$/, "");
  } else if (/(rb|ribu|k)$/.test(s)) {
    factor = 1_000;
    s = s.replace(/(rb|ribu|k)$/, "");
  }
  // "1,5" gaya Indonesia -> 1.5 ; titik dipakai sebagai pemisah ribuan.
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else s = s.replace(/\./g, "");
  const n = Number(s);
  if (!Number.isFinite(n)) return 0;
  return Math.round(n * factor);
}

/** Angka aman untuk perhitungan. */
export function num(n) {
  const v = Number(n);
  return Number.isFinite(v) ? v : 0;
}

export function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}
