[![make.fun - best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/arrijalu/saku-keluarga/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/arrijalu/saku-keluarga/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

# Saku Keluarga

Buku kas rumah tangga untuk satu keluarga di Bandung, dalam satu halaman statis tanpa jaringan.
Semua angka dalam Rupiah dengan format Indonesia, semua salinan dalam Bahasa Indonesia yang tenang dan
praktis. Data contoh November 2026 disimpan di `localStorage` pada kunjungan pertama, lalu setiap
perubahan — anggaran, pengeluaran, setoran tabungan, status tagihan — tersimpan di peramban yang sama.
Grafik digambar sebagai SVG sebaris oleh `app/scripts/charts.js`, tanpa pustaka luar.

## Tampilan

- `#/ringkasan` — Ringkasan bulan ini: empat ubin angka, donat pengeluaran per kategori, daftar batang, dan tiga tagihan terdekat.
- `#/kalkulator` — Kalkulator anggaran: sembilan baris rencana yang bisa diisi, total dan porsi dihitung ulang pada setiap ketikan.
- `#/pengeluaran` — Catatan pengeluaran: formulir tambah baris, tabel November 2026 dengan jumlah yang bisa disunting, hapus per baris, dan donat yang digambar ulang.
- `#/tabungan` — Tabungan & target: tiga target dengan cincin kemajuan, setoran bulanan yang dibutuhkan, dan setor cepat.
- `#/tagihan` — Tagihan & aturan 50-30-20: tabel tagihan dengan sisa hari dari 28 November 2026, status, aksi tandai lunas, dan tiga amplop.

## Jalankan

```
node serve.ts --port 8124
mkdir -p ../out && MAKEFUN_OUTPUT_DIR=../out node main.ts
```

Buka `http://localhost:8124` setelah perintah pertama. Perintah kedua menyalin `app/` dan `screenshots/`
ke direktori keluaran lalu menulis `dossier.json`.
