# RuangAI by CODEPOLITAN — Platform Revamp

Platform event dan pembelajaran AI praktis (Online & Offline) berbasis **Next.js App Router**, **TypeScript**, **Tailwind CSS v4**, dan **Supabase** (PostgreSQL, Auth Google OAuth, Storage).

## Dokumentasi Utama

- [PRD.md](./PRD.md) — Product Requirements Document, arsitektur sistem, skema database, dan roadmap 6 milestone.
- [DESIGN.md](./DESIGN.md) — Semantic Design System berdasarkan palet resmi RuangAI (`#7BBEDE`, `#C9E5F0`, `#FBF8F1`, `#F96E2B`, `#FFE4D7`, `#3A3A3A`, `#B3B3B3`, `#F2F2F2`) dan logo resmi.

## Setup Lokal (Milestone 1)

1. Install dependensi:

```bash
npm install
```

2. Salin variabel lingkungan dan isi kredensial proyek Supabase kamu:

```bash
cp .env.example .env.local
```

3. Jalankan migrasi SQL di Supabase SQL Editor secara berurutan:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/migrations/0002_rls_and_storage.sql`
   - `supabase/migrations/0003_checkout_simulation_rpc.sql`
   - `supabase/seed.sql` (opsional untuk data contoh event online & offline)

4. Aktifkan **Google OAuth** di Supabase Dashboard (`Authentication -> Providers -> Google`) dengan Redirect URL:
   - `http://localhost:3000/auth/callback`

5. Jalankan server development:

```bash
npm run dev
```

## Status Milestone

- [x] **M1 — Foundation & Auth:** Setup Next.js + Tailwind v4 + token `DESIGN.md`, migrasi skema Supabase + RLS + Storage + RPC atomic seat reservation, single-button Google OAuth, RBAC middleware, video embed normalizer (YouTube/Bunny/Vimeo), dan `PaymentProvider` simulation adapter.
- [x] **M2 — Public Storefront:** Landing page editorial dengan pratinjau ruang belajar, katalog event penuh (`/events`) dengan pencarian & filter Online/Offline, halaman detail event (`/events/[slug]`) dengan pemilih paket dan sticky CTA, serta halaman Tentang Kami (`/tentang-kami`).
- [x] **M3 — Checkout & Simulation:** RPC reservasi kursi & voucher atomik, halaman checkout simulasi pembayaran (`/checkout/[orderId]`) dengan QRIS/VA/E-Wallet, kode promo (`RUANGAI20`, `HEMAT25K`), trigger Lunas/Gagal/Kedaluwarsa, fast-path event gratis, dan handoff ke ruang event peserta (`/dashboard/events/[registrationId]`).
- [x] **M4 — Participant Dashboard:** Sidebar kiri terpisah, tab filter Event Saya, Ruang Event dengan E-Ticket QR offline, tautan meeting & file kalender `.ics`, unduhan PDF materi terproteksi via Signed URL (`/api/materials/[id]/download`), pemutar embed rekaman YouTube/Bunny/Vimeo, profil nama sertifikat, serta generator Sertifikat Partisipasi PDF + halaman verifikasi publik (`/verify/[code]`).
- [x] **M5 — Admin Panel & Reports:** Ringkasan KPI & grafik tren revenue (`/admin`), CRUD event online & offline (`/admin/events`, `/admin/events/new`, `/admin/events/[id]`) dengan kontrol dropdown & datetime kustom, upload PDF materi, paste link rekaman YouTube/Bunny/Vimeo, tombol selesaikan event + terbitkan sertifikat, manajemen pendaftar & check-in (`/admin/registrations`), keuangan & revenue (`/admin/finance`), laporan analitik (`/admin/reports`), serta ekspor CSV (`/api/admin/export`).
- [ ] **M6 — QA, Polish & Hardening:** Audit aksesibilitas, responsivitas, dan pengujian E2E.
