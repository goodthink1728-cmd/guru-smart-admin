# 🎓 GURU SMART ADMIN

**Sistem Administrasi Guru Terpadu, Modern, dan Skalabel**

Aplikasi administrasi guru terintegrasi untuk mengelola data siswa, absensi harian, jurnal mengajar guru, penilaian harian (PH), penilaian rapor (RDM / Kurikulum Merdeka), jadwal pelajaran, serta pusat import & export spreadsheet Excel.

---

## 🚀 Teknologi Utama

- **Frontend**: React 18 + TypeScript + Vite 5
- **Styling & UI**: Tailwind CSS (Desain Modern SaaS, Slate & Emerald Palette)
- **Icons**: Lucide React
- **Komponen**: Sistem komponen modular terinspirasi dari shadcn/ui (`Button`, `Card`, `Input`, `Badge`, `Modal`, `Toast`, `DataTable`, `EmptyState`, `LoadingState`, `ErrorState`)
- **Visualisasi & Grafik**: Recharts (Tren Kehadiran Mingguan & Distribusi Nilai Siswa)
- **Spreadsheet Engine**: SheetJS (`xlsx`) untuk import & export berkas Excel / RDM
- **Database & Auth**: Supabase (PostgreSQL dengan Row Level Security)
- **Routing**: React Router DOM v6

---

## 📁 Struktur Direktori Proyek

```
guru-smart-admin/
├── public/                      # Asset statis publik (favicon, logo)
├── legacy/                      # Arsip berkas prototype lama (tetap aman tersimpan)
├── supabase/
│   ├── migrations/
│   │   └── 20261128000001_initial_schema.sql  # Skema lengkap DDL PostgreSQL & RLS
│   └── seed/
│       └── seed.sql                          # Data awal sekolah, kelas, siswa, jadwal
├── src/
│   ├── components/
│   │   ├── layout/              # Sidebar, Topbar, MainLayout, MobileNav, UserProfileMenu, NotificationDropdown
│   │   ├── ui/                  # Reusable UI (Button, Card, Input, Badge, Modal, Toast, EmptyState, LoadingState, ErrorState)
│   │   ├── tables/              # DataTable responsif (Search, Filter, Sorting, Pagination)
│   │   └── import-export/       # ExcelDropzone, ExportButton
│   ├── pages/
│   │   ├── Dashboard/           # Ringkasan eksekutif, indikator KPI, grafik kehadiran & distribusi nilai
│   │   ├── DataSiswa/           # Tabel master siswa, modal tambah siswa, export Excel
│   │   ├── Absensi/             # Placeholder terstruktur modul absensi
│   │   ├── JurnalGuru/          # Placeholder terstruktur modul jurnal harian guru
│   │   ├── PenilaianHarian/     # Placeholder terstruktur modul penilaian harian
│   │   ├── PenilaianRapor/      # Placeholder terstruktur modul penilaian rapor (RDM)
│   │   ├── JadwalPelajaran/     # Agenda jadwal tatap muka & ruang kelas
│   │   ├── ExcelImportCenter/   # Dropzone upload Excel, parse preview, unduh template
│   │   ├── Laporan/             # Pusat cetak dan rekapitulasi administrasi
│   │   ├── Pengaturan/          # Konfigurasi Supabase URL/Key & identitas guru
│   │   └── NotFoundPage.tsx     # Penanganan rute 404
│   ├── services/
│   │   ├── supabaseClient.ts    # Abstraksi koneksi Supabase & fallback mode demo
│   │   └── demoDataService.ts   # Data simulasi lengkap & jelas tertandai
│   ├── lib/
│   │   ├── utils.ts             # Tailwind classnames merger (clsx + twMerge)
│   │   ├── formatters.ts        # Format tanggal & angka bahasa Indonesia
│   │   └── supabase.ts          # Inisialisasi Supabase client
│   ├── types/
│   │   ├── database.types.ts    # Tipe PostgreSQL Supabase
│   │   ├── navigation.types.ts  # Tipe menu dan navigasi
│   │   ├── dashboard.types.ts   # Tipe metrik, tren grafik, dan progress
│   │   └── index.ts             # Central types export
│   ├── hooks/
│   │   ├── useToast.ts          # Hook notifikasi toast
│   │   └── useDashboardData.ts  # Hook data dashboard dan rekap
│   ├── routes/
│   │   └── AppRoutes.tsx        # Definisi rute aplikasi
│   ├── App.tsx                  # Root provider wrapper (Router, Toast)
│   ├── main.tsx                 # Entry point React
│   └── index.css                # Konfigurasi Tailwind & scrollbar kustom
├── .env.example                 # Panduan environment variable
├── .env                         # Konfigurasi env aktif
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## 🎨 Design System

- **Gaya Desain**: Modern SaaS, bersih, profesional, desktop-first, mobile-friendly.
- **Palet Warna**:
  - **Primary**: Emerald (`#059669` / `#10b981`) melambangkan ketertiban, stabilitas pendidikan, dan kenyamanan mata bagi guru.
  - **Slate & Brand**: Slate (`#0f172a`, `#334155`, `#64748b`) untuk tipografi tegas dan sidebar profesional.
  - **Status**: Sukses (Hijau), Peringatan (Amber), Bahaya (Rose), Info (Sky).
- **Komponen State**:
  - `LoadingState`: Skeleton loading dan spinner interaktif.
  - `EmptyState`: Tampilan ramah pengguna saat data kosong disertai tombol aksi cepat.
  - `ErrorState`: Penanganan error elegan dengan tombol coba lagi (*retry*).

---

## ⚙️ Menjalankan Proyek Secara Lokal

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Konfigurasi Environment (`.env`)
Salin file `.env.example` menjadi `.env`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_APP_NAME="Guru Smart Admin"
VITE_APP_VERSION="1.0.0"
VITE_ENABLE_DEMO_DATA=true
```
> **Catatan Keamanan**: Hanya gunakan `Anon Key` pada frontend. `Service Role Key` **tidak boleh** ditaruh di dalam kode frontend.

### 3. Menjalankan Server Pengembangan
```bash
npm run dev
```
Akses di browser pada: `http://localhost:3000`

### 4. Build untuk Produksi
```bash
npm run build
```

---

## 🗄️ Database Supabase & Migrasi

Skema basis data awal telah dirancang dengan prinsip normalisasi yang bersih di folder `supabase/`:
- Jalankan skrip `supabase/migrations/20261128000001_initial_schema.sql` di Supabase SQL Editor untuk membuat tabel:
  - `schools`, `classes`, `students`, `attendance`, `teacher_journals`, `grades`, `schedules`
  - Dilengkapi Row Level Security (RLS) dan index untuk performa query optimal.
- Jalankan `supabase/seed/seed.sql` untuk mengisi data awal sekolah dan sampel siswa.

---

## 📌 Status & Roadmap Pengembangan

- [x] **Fondasi Arsitektur (Tahap 1 - Selesai)**: Struktur proyek, layout responsif, sidebar, topbar, sistem komponen UI, routing 10 menu, dashboard eksekutif + Recharts, tabel siswa + modal, Excel Dropzone, konfigurasi Supabase + SQL migrations.
- [ ] **Modul 2**: Formulir Absensi Harian interaktif, Jurnal Mengajar Guru + upload dokumentasi, Penilaian Harian (PH) dengan penghitung otomatis KKM & Remedial.
- [ ] **Modul 3**: Penilaian Rapor RDM/Kurikulum Merdeka, generate deskripsi otomatis, cetak Buku Nilai & Ekspor Excel formal.
