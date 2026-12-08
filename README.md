# Luminara Dental Clinic — RFM Patient Segmentation Dashboard

Aplikasi web analitik berbasis React dan Vite untuk mengelompokkan pasien Luminara Dental Clinic ke dalam 8 segmen **RFM (Recency, Frequency, Monetary)** langsung dari file ekspor Excel Rekam Medis Elektronik (RME). Seluruh pemrosesan data berjalan 100% lokal di browser tanpa mengirim identitas pasien ke server eksternal.

## Fitur Utama

| Fitur | Deskripsi |
| :--- | :--- |
| Auto-Cleansing Ekspor RME | Membaca langsung file `.xlsx`/`.xls`/`.csv` hasil ekspor RME, mengkalibrasi nominal singkat di bawah 1.000 menjadi ribuan, serta menyaring baris `PASIEN LUAR` dan transaksi belum bayar secara transparan. |
| Gabung Multi-Bulan & Deduplikasi | Mendukung unggah satu atau banyak file RME sekaligus serta fitur Gabung ke Data Aktif dengan deduplikasi otomatis berbasis `No. rawat`. |
| Segmentasi Biner 8 Kombinasi (2 x 2 x 2) | Mengelompokkan pasien secara tepat ke dalam 8 segmen: Champion, Spender Baru, At Risk (Bernilai), Hibernating (Bernilai), Loyal (Nilai Kecil), New / Potential, Needs Attention, dan Lost / Dormant. |
| Kontrol Ambang Batas Interaktif | Mengatur tanggal acuan Recency, batas hari R Tinggi, minimal kunjungan F Tinggi, dan minimal nominal M Tinggi secara langsung dengan opsi reset ke rekomendasi otomatis. |
| Daftar Pasien & Riwayat Kunjungan | Menampilkan `No. Rekam Medis` dan `Nama Pasien` lengkap dengan pencarian, filter segmen, pengurutan, panel riwayat kunjungan per pasien, serta ekspor ke `.xlsx` per segmen atau seluruh data. |
| Panduan Strategi Klinik | Menyajikan matriks profil R-F-M dan rekomendasi tindak lanjut operasional untuk setiap segmen beserta jumlah pasien dan kontribusi omzetnya. |

## Tech Stack

| Lapisan | Teknologi |
| :--- | :--- |
| Frontend Framework | React 19, Vite 6 |
| Styling & Design Tokens | Tailwind CSS v4, OKLCH CSS Variables |
| Visualisasi Data | Recharts |
| Parsing & Ekspor Excel | SheetJS (`xlsx`) |
| Ikon | Lucide React |

## Arsitektur Sistem

```
File Ekspor RME (.xlsx / .xls / .csv)
        |
        v
[rmeRfmParser.js]
  |-- Auto-cleansing nominal (< 1000 x 1000)
  |-- Filter PASIEN LUAR & status belum bayar
  |-- Deduplikasi multi-file via No. rawat
  |-- Agregasi pasien unik via No. Rekam Medis
        |
        v
[Mesin Klasifikasi RFM 2 x 2 x 2]
  |-- Tanggal acuan Recency & ambang batas R, F, M (dinamis)
  |-- Pemetaan 8 segmen + strategi tindak lanjut
        |
        v
[Antarmuka Dashboard (Client-Side)]
  |-- Ringkasan RFM (KPI & Grafik Distribusi/Omzet)
  |-- Daftar Pasien (Nama, No. RM, Riwayat Kunjungan, Ekspor .xlsx)
  |-- Panduan Strategi & Sumber Data
```

## Cara Menjalankan Lokal

```bash
npm install
npm run dev
```

Untuk build produksi:

```bash
npm run build
npm run preview
```

## Environment Variables

Aplikasi ini tidak memerlukan environment variable apa pun karena seluruh pemrosesan file RME berjalan sepenuhnya di sisi klien (browser).

## Lisensi

Proyek internal untuk operasional dan portofolio analitik Luminara Dental Clinic.
