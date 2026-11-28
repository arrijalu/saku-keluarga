// Data contoh rumah tangga: pemasukan, 20 pengeluaran November 2026,
// 9 baris anggaran, 3 target tabungan, dan 6 tagihan.

export const TODAY = "2026-11-28";
export const MONTH_LABEL = "November 2026";

export const seedIncome = {
  gaji: 7200000,
  usaha: 1250000,
};

export const CATEGORIES = [
  { id: "dapur", name: "Belanja dapur", color: "#0f766e" },
  { id: "transport", name: "Transportasi", color: "#0e7490" },
  { id: "pendidikan", name: "Pendidikan", color: "#2563eb" },
  { id: "kesehatan", name: "Kesehatan", color: "#7c3aed" },
  { id: "tagihan", name: "Tagihan rumah", color: "#b45309" },
  { id: "langganan", name: "Langganan", color: "#0891b2" },
  { id: "arisan", name: "Arisan", color: "#4d7c0f" },
  { id: "zakat", name: "Zakat & sedekah", color: "#a16207" },
  { id: "darurat", name: "Dana darurat", color: "#64748b" },
  { id: "lain", name: "Lain-lain", color: "#94a3b8" },
];

export const seedBudget = [
  { id: "dapur", name: "Belanja dapur", planned: 2600000 },
  { id: "transport", name: "Transportasi", planned: 900000 },
  { id: "pendidikan", name: "Pendidikan", planned: 850000 },
  { id: "kesehatan", name: "Kesehatan", planned: 400000 },
  { id: "tagihan", name: "Tagihan rumah", planned: 1150000 },
  { id: "langganan", name: "Langganan", planned: 250000 },
  { id: "arisan", name: "Arisan", planned: 500000 },
  { id: "zakat", name: "Zakat & sedekah", planned: 300000 },
  { id: "darurat", name: "Dana darurat", planned: 600000 },
];

export const seedExpenses = [
  { id: "e01", date: "2026-11-01", category: "dapur", note: "Belanja bulanan di pasar Kosambi", amount: 615000 },
  { id: "e02", date: "2026-11-02", category: "tagihan", note: "Listrik PLN token 500 kWh", amount: 412000 },
  { id: "e03", date: "2026-11-03", category: "transport", note: "Bensin motor dan tarif ojol", amount: 145000 },
  { id: "e04", date: "2026-11-04", category: "pendidikan", note: "SPP sekolah anak pertama", amount: 425000 },
  { id: "e05", date: "2026-11-05", category: "dapur", note: "Sayur, telur, dan lauk mingguan", amount: 187000 },
  { id: "e06", date: "2026-11-06", category: "kesehatan", note: "Vitamin dan obat batuk di apotek", amount: 98000 },
  { id: "e07", date: "2026-11-08", category: "langganan", note: "Paket internet rumah 30 Mbps", amount: 285000 },
  { id: "e08", date: "2026-11-09", category: "dapur", note: "Beras 10 kg dan minyak goreng", amount: 214000 },
  { id: "e09", date: "2026-11-10", category: "arisan", note: "Setoran arisan RT bulan November", amount: 500000 },
  { id: "e10", date: "2026-11-11", category: "zakat", note: "Zakat penghasilan bulanan", amount: 150000 },
  { id: "e11", date: "2026-11-12", category: "transport", note: "Servis ringan motor di bengkel", amount: 165000 },
  { id: "e12", date: "2026-11-14", category: "dapur", note: "Belanja mingguan di minimarket", amount: 232000 },
  { id: "e13", date: "2026-11-15", category: "pendidikan", note: "Buku latihan dan alat tulis", amount: 134000 },
  { id: "e14", date: "2026-11-17", category: "tagihan", note: "Air PDAM bulan November", amount: 96000 },
  { id: "e15", date: "2026-11-18", category: "kesehatan", note: "Periksa gigi di puskesmas", amount: 75000 },
  { id: "e16", date: "2026-11-20", category: "dapur", note: "Lauk, buah, dan susu anak", amount: 268000 },
  { id: "e17", date: "2026-11-21", category: "lain", note: "Perbaikan keran dapur", amount: 85000 },
  { id: "e18", date: "2026-11-23", category: "transport", note: "Ojol antar anak les", amount: 62000 },
  { id: "e19", date: "2026-11-25", category: "langganan", note: "Iuran kebersihan komplek", amount: 50000 },
  { id: "e20", date: "2026-11-26", category: "zakat", note: "Sedekah Jumat dan infak masjid", amount: 100000 },
];

export const seedGoals = [
  {
    id: "darurat",
    name: "Dana darurat 6 bulan",
    target: 24000000,
    saved: 9450000,
    deadline: "2027-11-30",
    note: "Enam bulan biaya hidup sebagai jaring pengaman.",
  },
  {
    id: "dapur",
    name: "Renovasi dapur",
    target: 15000000,
    saved: 4200000,
    deadline: "2027-06-30",
    note: "Lemari, keramik, dan perbaikan saluran air.",
  },
  {
    id: "pendidikan",
    name: "Pendidikan anak",
    target: 30000000,
    saved: 11800000,
    deadline: "2028-07-01",
    note: "Biaya masuk sekolah lanjutan tahun 2028.",
  },
];

export const seedBills = [
  { id: "listrik", name: "Listrik PLN", due: "2026-11-20", amount: 412000, paid: true, note: "Token prabayar 500 kWh" },
  { id: "air", name: "Air PDAM", due: "2026-11-27", amount: 96000, paid: false, note: "Pemakaian 18 m³" },
  { id: "internet", name: "Internet rumah", due: "2026-12-05", amount: 285000, paid: false, note: "Paket 30 Mbps" },
  { id: "bpjs", name: "BPJS Kesehatan", due: "2026-12-10", amount: 350000, paid: false, note: "Keluarga 4 jiwa" },
  { id: "arisan", name: "Arisan RT", due: "2026-12-15", amount: 500000, paid: false, note: "Setoran bulanan" },
  { id: "zakat", name: "Zakat & sedekah", due: "2026-12-25", amount: 250000, paid: false, note: "Zakat penghasilan" },
];

export const BUCKETS = [
  { id: "need", name: "Kebutuhan pokok", pct: 0.5, color: "need" },
  { id: "want", name: "Keinginan", pct: 0.3, color: "want" },
  { id: "save", name: "Tabungan & utang", pct: 0.2, color: "save" },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) ?? { id, name: "Lain-lain", color: "#94a3b8" };
}
