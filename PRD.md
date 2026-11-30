# Product Requirements Document (PRD) — RuangAI Platform Revamp

- **Product Name:** RuangAI by CODEPOLITAN (`ruangai.id`)
- **Document Version:** 1.0 (MVP Revamp Blueprint)
- **Status:** Ready for Implementation Review
- **Target Stack:** Next.js (App Router, TypeScript, Tailwind CSS) + Supabase (PostgreSQL, Auth, Storage)
- **Payment Mode (MVP):** Payment Simulation Engine (Adapter-ready for Midtrans / Xendit in Phase 2)
- **Visual Authority:** `DESIGN.md` (Official RuangAI palette `#7BBEDE` / `#F96E2B` / `#FBF8F1` + official logo + `v7` editorial layout structure)

---

## 1. Executive Summary & Product Vision

RuangAI by CODEPOLITAN is revamping `ruangai.id` from a static scholarship/program landing page into a full-stack **AI Learning & Event Platform**. The new platform focuses exclusively on structured, practical AI events—both **Online** (Webinar, Bootcamp, AI Update) and **Offline** (Workshop Tatap Muka, Meetup, Seminar)—with an end-to-end digital experience covering discovery, registration, payment, post-event learning assets, and administrative revenue management.

### Core Product Pillars
1. **Event-First Public Storefront:** Clean, high-conversion catalog showcasing upcoming Online and Offline AI events with transparent syllabi, schedules, quotas, and tiered ticket packages.
2. **Zero-Friction Authentication:** Unified login and registration through a single **"Lanjutkan dengan Google"** button. No email/password forms or manual account creation friction.
3. **Self-Service Participant Portal:** A dedicated workspace where confirmed participants manage registrations, join online sessions or view offline e-tickets, download protected PDF materials, watch embedded session recordings, and claim automatic participation certificates once events finish.
4. **Operational Admin Panel:** A centralized back-office for RuangAI staff to create and publish events, upload materials, attach recording embed links, track registrants, monitor revenue, and export financial reports.

---

## 2. Scope & Boundaries

### 2.1 In-Scope (MVP — Phase 1)
- **Public Surfaces:**
  - Landing Page (`/`) adapted from `.reference/ruangai-homepage-v7.html` (re-skinned to official RuangAI palette and logo, supporting both Online & Offline events).
  - Full Event Catalog Page (`/events`) with search and filtering (format Online/Offline, category, price, availability).
  - Event Detail Page (`/events/[slug]`) with multi-tier package selection, schedule, venue/platform details, syllabus, speaker profile, and sticky registration CTA.
  - About Us Page (`/tentang-kami`) adapted from `.reference/ruangai-tentang-kami-v7.html`.
  - Public Certificate Verification Page (`/verify/[code]`).
- **Authentication & Authorization:**
  - Single-button Google OAuth via Supabase Auth (handles both sign-up and sign-in seamlessly).
  - Intent preservation (unauthenticated user clicking register on an event is returned directly to checkout after Google sign-in).
  - Role-Based Access Control (RBAC) supporting `participant`, `admin`, and `super_admin`.
- **Checkout & Payment Simulation Engine:**
  - Instant confirmation for free events (`price = 0`).
  - Realistic simulated checkout flow for paid events (payment method selection: QRIS, Virtual Account, E-Wallet; simulated payment states: Pay/Success, Expire, Fail).
  - Atomic seat reservation with 15-minute hold expiry.
  - Voucher/discount code support (optional toggle per event).
  - Decoupled `PaymentProvider` interface for drop-in Midtrans or Xendit integration in Phase 2.
- **Participant Dashboard (`/dashboard`):**
  - My Events overview (Upcoming, Pending Payment, Completed).
  - Event Room per confirmed registration:
    - Online access (Zoom/Google Meet link unlocked after payment) or Offline E-Ticket (venue address, Google Maps link, unique QR ticket code).
    - Protected PDF material downloads via short-lived Supabase Signed URLs.
    - Embedded video recordings (YouTube, Vimeo, or Bunny Stream links pasted by admin, normalized to safe embeds inside the gated Event Room).
    - Automatic **Sertifikat Partisipasi** (PDF download + verification link) unlocked as soon as the event is marked completed.
  - Transaction history & downloadable receipt/invoice view.
  - Lightweight profile settings (certificate full name, WhatsApp number, profession/organization).
- **Admin Dashboard (`/admin`):**
  - Executive KPI overview (gross/net revenue, total registrants, active events, conversion rate).
  - Full Event CRUD (Online/Offline, categories, multi-tier packages, quotas, meeting URLs or venue details, banner upload, PDF material upload, video recording URL embeds, status transitions including "Selesaikan Event").
  - Registrant management (filter by event/status, search, CSV export, optional attendance/check-in toggle).
  - Finance & revenue dashboard (order list, revenue breakdown by event, category, and format; CSV export).
  - Analytics & reports (time-series revenue & registration trends, Online vs Offline performance, top-performing events).
  - User role management (promote/demote admin privileges by `super_admin`).

### 2.2 Explicit Out-of-Scope (MVP)
- Legacy Beasiswa / Scholarship program pages (`.reference/Chapter 3.png` is retired; platform focuses 100% on the event catalog).
- Live third-party payment gateway integration (Midtrans / Xendit / Duitku deferred to Phase 2).
- Manual email + password registration, forgot-password flows, or username/password login.
- Self-hosted video transcoding/HLS pipeline (recordings use admin-provided embed URLs from YouTube, Bunny Stream, or Vimeo).
- Automated WhatsApp blast/gateway integration and native mobile applications.
- Recurring subscription billing engine (Monthly Pass is treated as a standard ticket tier in MVP; auto-renewal deferred to Phase 2).

---

## 3. User Personas & RBAC Matrix

| Role | Code | Description | Access Scope |
|---|---|---|---|
| **Guest** | `anon` | Public visitor discovering AI classes | Landing page, event catalog, event detail, about page, public certificate verification |
| **Participant** | `participant` | Default role for every Google OAuth user | All public routes + checkout + `/dashboard/*` (own registrations, orders, PDFs, recordings, certificates) |
| **Admin** | `admin` | RuangAI event & operations team | All participant routes + `/admin/*` (events, materials, recordings, registrants, finance, reports) |
| **Super Admin** | `super_admin` | Platform owner / technical lead | All admin routes + user role management + system audit logs |

**Security Rule:** Users can never self-assign `admin` or `super_admin`. New Google OAuth accounts always receive `participant` via a database trigger. Promotion occurs only via `super_admin` in `/admin/users` or initial database seeding.

---

## 4. End-to-End User Flows

### 4.1 Discovery, Single-Button Google Auth & Simulated Checkout

```mermaid
flowchart TD
    A[Landing Page / Event Catalog] --> B[Click 'Daftar' on Online or Offline Event]
    B --> C[Event Detail Page: /events/slug]
    C --> D[Select Ticket Tier / Package]
    D --> E{User Logged In?}
    E -- No --> F[Google Auth Gate: 'Lanjutkan dengan Google']
    F --> G[Supabase Google OAuth Callback]
    G --> H[Auto-Create/Fetch Profile & Redirect Back]
    H --> I[Reserve Seat & Create Order]
    E -- Yes --> I
    I --> J{Event Price == 0?}
    J -- Yes --> K[Auto-Confirm Registration]
    J -- No --> L[Simulated Checkout Page: /checkout/orderId]
    L --> M{Simulated Action}
    M -- Simulasi Bayar Lunas --> K
    M -- Simulasi Gagal / Kedaluwarsa --> N[Mark Order Failed/Expired & Release Seat]
    K --> O[Redirect to Participant Event Room: /dashboard/events/regId]
```

### 4.2 Post-Event Learning Assets & Automatic Certificate Unlock

```mermaid
flowchart LR
    A[Confirmed Registration] --> B[Participant Event Room]
    B --> C{Event Format}
    C -- Online --> D[Show Zoom/Meet Link + Schedule]
    C -- Offline --> E[Show Venue Map + E-Ticket QR]
    B --> F[Download PDF Materials via Signed URL]
    B --> G[Watch Embedded Video Recording]
    H[Admin Marks Event Completed] --> I[Auto-Unlock Sertifikat Partisipasi]
    I --> J[Generate PDF Certificate + Verification Code]
    J --> K[Public Verify URL: /verify/code]
```

---

## 5. Detailed Functional Requirements

### FR-01: Landing Page, Catalog & About Page
- **Landing Page (`/`):**
  - Sticky navigation bar with official RuangAI logo, links (`Event`, `Jalur Belajar`, `AI Update`, `Untuk Organisasi`, `Tentang Kami`), and primary action button (`Masuk dengan Google` when logged out; avatar + `Dashboard Saya` when logged in).
  - Hero section with value proposition, dual CTA (`Jelajahi Event` + `Pelajari Alur`), social proof strip, and structured visual showcase.
  - Learning Pathways (`Understand AI`, `Use AI`, `Apply AI`, `Create with AI`) linking to filtered catalog queries.
  - Upcoming Events showcase grouped or filterable by **Online** vs **Offline** and category (`Webinar`, `Bootcamp`, `AI Update`, `Workshop Offline`), displaying poster/thumbnail, format badge, date/time (WIB), countdown timer, starting price (or `GRATIS`), remaining quota indicator, and `Daftar` button.
  - Mentors/Practitioners showcase, Participant Outcomes & Testimonials, For Organizations (B2B/Community inquiry CTA), and expandable FAQ accordion.
- **Catalog Page (`/events`):**
  - Real-time search by title/topic, filter chips for Format (`Semua`, `Online`, `Offline`), Category (`Webinar`, `Bootcamp`, `AI Update`, `Workshop`), Status (`Akan Datang`, `Selesai`), and Sort (`Terdekat`, `Harga Terendah`, `Terpopuler`).
- **About Page (`/tentang-kami`):**
  - Brand story of RuangAI by CODEPOLITAN, mission, ecosystem track record since 2016, and CTA back to upcoming events.

### FR-02: Event Detail Page (`/events/[slug]`)
- Displays full event context before registration:
  - Format badge (`ONLINE` in Soft Mist Blue or `OFFLINE` in Soft Apricot) and Category tag.
  - Title, subtitle, hero visual/poster, schedule (`date`, `start_time - end_time WIB`), and countdown.
  - For Online events: platform label (e.g., `Live via Zoom`) with actual meeting link hidden until confirmed.
  - For Offline events: venue name, city, full street address, Google Maps link, and seat availability.
  - Rich sections: Tentang Acara Ini, Apa yang Akan Dipelajari (bullet list), Profil Pemateri, and Benefit yang Didapat.
  - **Package / Tier Selector:** Supports 1 to 4 ticket tiers per event (e.g., `Reguler`, `Single Session`, `Premium`, `Supporter`), showing price, feature checklist, remaining seats per tier, and whether PDF materials / video recordings are included.
  - Sticky desktop sidebar & mobile bottom bar summarizing selected tier, price, and primary `Daftar Sekarang` button.
  - Sold-out or registration-closed states disable checkout cleanly and display clear status messaging.

### FR-03: Single-Button Google Authentication (`/login`)
- Authentication page and modal contain **only one auth action**: **"Lanjutkan dengan Google"** styled with the official Google "G" mark.
- No email input, no password field, no separate "Register" tab. Copy clarifies: *"Masuk atau buat akun RuangAI secara otomatis menggunakan akun Google kamu."*
- **First-Time User Provisioning:** A Supabase database trigger on `auth.users` automatically creates a `profiles` row populated with `full_name`, `email`, and `avatar_url` from Google metadata, with `role = 'participant'`.
- **Redirect Preservation:** Passing `?next=/events/[slug]?tier=[tierId]` persists through the OAuth callback (`/auth/callback`) so the user lands right back at checkout.
- **Certificate Name Check:** Inside the dashboard or checkout confirmation, participants can verify or edit their `certificate_name` (defaults to Google display name) and optionally add their WhatsApp number.

### FR-04: Checkout & Payment Simulation Engine (`/checkout/[orderId]`)
- **Order Creation & Seat Hold:**
  - Clicking `Daftar Sekarang` invokes a server action calling an atomic PostgreSQL RPC (`create_order_with_seat_hold`).
  - Validates event is `published`, registration window is open, user is not already confirmed for the same event, and `tier.seats_taken < tier.quota`.
  - Increments reserved count and sets `orders.expires_at = now() + interval '15 minutes'`.
  - Free tiers (`total_amount = 0`) skip simulation and immediately set `order.status = 'paid'` and `registration.status = 'confirmed'`.
- **Simulated Checkout Interface:**
  - Displays clear subtle banner: *"Mode Simulasi Pembayaran (MVP) — Tidak ada pemotongan dana sungguhan."*
  - Shows order summary: event title, format, date, selected tier, subtotal, optional voucher discount, grand total, and live 15-minute expiry countdown.
  - Allows selecting simulated payment channel (`QRIS`, `Virtual Account BCA`, `Virtual Account Mandiri`, `GoPay / E-Wallet`).
  - Provides explicit simulation action buttons:
    - **Simulasi Pembayaran Berhasil (Lunas):** triggers server-side `PaymentProvider.confirmSimulatedPayment(orderId, 'paid')` -> updates order to `paid`, creates/activates `registration` (`confirmed`) with unique ticket code `RAI-YYYY-XXXXX`, logs payment timestamp, redirects to `/dashboard/events/[registrationId]`.
    - **Simulasi Pembayaran Gagal:** marks order `failed` and releases held seat.
    - **Simulasi Kedaluwarsa:** marks order `expired` and releases held seat.
- **Phase 2 Gateway Readiness:**
  - All checkout and status transitions flow through an internal `PaymentProvider` TypeScript interface (`createCheckoutSession`, `handleWebhook`, `getPaymentStatus`). Replacing `SimulatedPaymentProvider` with `MidtransProvider` or `XenditProvider` requires zero UI flow or database schema redesign.

### FR-05: Participant Dashboard (`/dashboard`)
- **Layout:** Clean Operate-mode sidebar (`Event Saya`, `Riwayat Transaksi`, `Profil`) with quick return link to public catalog.
- **Event Saya (`/dashboard`):**
  - Filter tabs: `Akan Datang`, `Menunggu Pembayaran` (with direct `Lanjutkan Bayar` link if unexpired), `Selesai`.
  - Cards show event format badge, date/time, package tier, quick status pills (`Tiket Aktif`, `Materi Tersedia`, `Rekaman Tersedia`, `Sertifikat Siap`).
- **Event Room (`/dashboard/events/[registrationId]`):**
  - **Tab 1 — Akses & Info Event:**
    - Online: meeting platform, clickable `Buka Ruang Meeting` button (revealed only when confirmed), meeting passcode if provided, and calendar add button (`.ics` download).
    - Offline: venue name, address, Google Maps link, and scannable **E-Ticket Card** displaying participant name, ticket code, tier, and QR code.
  - **Tab 2 — Materi PDF:**
    - Lists all uploaded PDF documents for the event (`title`, `file_size`, `description`).
    - Clicking `Unduh PDF` calls a Next.js Route Handler (`/api/materials/[materialId]/download`) which verifies auth + confirmed registration for that event, then generates a 5-minute Supabase Signed URL and redirects/downloads securely.
  - **Tab 3 — Rekaman Video:**
    - Lists recording sessions attached by admin (respecting `tier.includes_recording` if configured; shows upgrade/locked notice otherwise).
    - Renders responsive 16:9 sanitized iframe player supporting **YouTube** (`youtube.com/watch?v=...`, `youtu.be/...`), **Bunny Stream** (`iframe.mediadelivery.net/embed/...` or `iframe.mediadelivery.net/play/...`), and **Vimeo** (`vimeo.com/...`).
    - Displays graceful empty state (*"Rekaman akan tersedia setelah sesi selesai dan diunggah oleh tim RuangAI"*) if no link is attached yet.
  - **Tab 4 — Sertifikat Partisipasi:**
    - Locked state before completion: *"Sertifikat partisipasi otomatis terbuka setelah event selesai."*
    - Unlocked state automatically when `event.status === 'completed'` for every `confirmed` participant.
    - Displays certificate preview card with participant's `certificate_name`, event title, completion date, unique serial number (`CERT-RAI-YYYY-XXXXX`), `Unduh Sertifikat (PDF)` button (generated dynamically on server using `pdf-lib`), and `Salin Link Verifikasi` button pointing to `/verify/[code]`.
- **Riwayat Transaksi (`/dashboard/transactions`):**
  - Table of all orders (`invoice_number`, event, tier, payment method, amount, status, date) with printable receipt modal.
- **Profil (`/dashboard/profile`):**
  - Read-only Google email & avatar; editable `certificate_name`, `whatsapp_number`, `occupation`, and `organization`.

### FR-06: Admin Dashboard (`/admin`)
- Protected by Next.js middleware + server-side layout guard checking `profile.role IN ('admin', 'super_admin')`.
- **Overview (`/admin`):**
  - 4 primary KPI cards: Total Pendapatan (IDR), Pendapatan Bulan Ini, Total Pendaftar Terkonfirmasi, Event Aktif (Online / Offline split).
  - Dual chart: Tren Pendapatan & Pendaftar 30 Hari Terakhir.
  - Recent orders table & Upcoming events requiring attention (e.g., past end date not yet marked `completed`).
- **Manajemen Event (`/admin/events`):**
  - Table/grid of all events with status badges (`Draft`, `Published`, `Completed`, `Archived`), format (`Online`/`Offline`), registrant count vs total quota, and revenue per event.
  - **Create / Edit Event Form (`/admin/events/new`, `/admin/events/[id]`):**
    - Tab 1 (Detail Dasar): Title, auto-generated editable slug, subtitle, category, format toggle (`Online` / `Offline`), start & end datetime (WIB), registration deadline, banner image upload (to public Supabase bucket), description, learning points (dynamic list), speaker name/role/bio/avatar.
    - Conditional fields: `meeting_url` & `meeting_passcode` when Online; `venue_name`, `venue_city`, `venue_address`, `maps_url` when Offline.
    - Tab 2 (Paket & Harga): Add/edit/remove `event_tiers` (name, price IDR where `0` = gratis, quota, benefits list, `includes_recording` toggle, `includes_materials` toggle).
    - Tab 3 (Materi PDF & Rekaman):
      - Upload one or more PDF files directly to private Supabase bucket `event-materials` with title and sort order; delete/replace support.
      - Paste video recording links (YouTube, Bunny Stream, or Vimeo) with session title and sort order; real-time URL parser & embed preview so admin immediately confirms the link works.
    - Tab 4 (Sertifikat & Status): Certificate title/signer metadata, status action buttons (`Simpan Draft`, `Publikasikan`, `Tandai Selesai & Terbitkan Sertifikat`, `Arsipkan`).
    - Clicking **"Tandai Selesai & Terbitkan Sertifikat"** sets `event.status = 'completed'` and batch-generates `certificates` records for all `confirmed` registrations of that event.
- **Manajemen Pendaftar (`/admin/registrations`):**
  - Filter by event, format, registration status (`confirmed`, `cancelled`), and search by name/email/ticket code.
  - Actions: view participant detail, toggle offline check-in status (`checked_in_at`), export filtered registrants to CSV.
- **Keuangan & Revenue (`/admin/finance`):**
  - Summary metrics: Total Gross Revenue, Total Discount/Voucher, Net Revenue, Pending Order Value, Refunded/Expired count.
  - Filterable transaction ledger (by date range, event, payment status, simulated method).
  - Revenue breakdown table per event (Event, Format, Tiket Terjual, Gross, Discount, Net).
  - Export financial ledger to CSV.
- **Laporan & Analitik (`/admin/reports`):**
  - Period selector (7 hari, 30 hari, 90 hari, Tahun Ini, Custom).
  - Charts: Revenue Trend (Area/Bar chart), Online vs Offline Revenue & Attendance comparison, Category Performance (`Webinar` vs `Bootcamp` vs `AI Update` vs `Workshop`), Registration Conversion Funnel (Orders Created vs Paid vs Expired).
  - Exportable summary CSV / printable report view.
- **Manajemen Pengguna (`/admin/users` — `super_admin` only):**
  - List users, search by email/name, view total events joined, change role between `participant` and `admin` (recorded in `audit_logs`).

### FR-07: Public Certificate Verification (`/verify/[code]`)
- Publicly accessible page without login.
- Displays official RuangAI verification badge, holder's `certificate_name`, event title, event date, format, issue date, and serial number if valid; clean "Sertifikat tidak ditemukan" state if invalid.

---

## 6. System Architecture

### 6.1 High-Level Architecture Diagram

```mermaid
flowchart TB
    subgraph Client [Browser / Next.js Client]
        PUB[Public Pages: Landing, Catalog, Detail]
        PART[Participant Dashboard: Event Room, PDF, Video, Cert]
        ADM[Admin Dashboard: Events, Finance, Reports]
    end

    subgraph NextJS [Next.js App Router Server - Vercel / Node]
        MW[Middleware: Session Refresh & RBAC Route Guard]
        RSC[Server Components & Server Actions]
        API[Route Handlers: Auth Callback, Signed PDF URL, Cert PDF Gen, Export CSV]
        PAY[PaymentProvider Interface -> SimulatedPaymentProvider MVP]
        VID[Video Embed URL Normalizer: YouTube / Bunny / Vimeo]
    end

    subgraph Supabase [Supabase Platform]
        AUTH[Supabase Auth: Google OAuth 2.0]
        DB[(PostgreSQL + RLS + Atomic Seat RPC)]
        ST_PUB[Storage Bucket: event-assets - Public]
        ST_PRIV[Storage Bucket: event-materials - Private]
    end

    PUB & PART & ADM --> MW
    MW --> RSC & API
    RSC & API --> PAY
    RSC --> VID
    API & RSC --> DB
    MW & API --> AUTH
    API --> ST_PUB & ST_PRIV
```

### 6.2 Technology Stack Summary

| Layer | Technology | Rationale |
|---|---|---|
| **Framework** | Next.js 15+ (App Router), React 19, TypeScript | SSR/ISR for public SEO + cohesive full-stack Server Actions & Route Handlers |
| **Styling & UI** | Tailwind CSS v4 + Radix UI / shadcn-style accessible primitives | Strict token mapping from `DESIGN.md`, keyboard-accessible dialogs/tabs/menus |
| **Database** | Supabase PostgreSQL | Relational ACID guarantees for orders, atomic seat quotas, and SQL revenue aggregations |
| **Authentication** | Supabase Auth (`@supabase/ssr`) — Google OAuth only | Native cookie-based SSR session handling with single-button Google sign-in |
| **File Storage** | Supabase Storage | Unified platform for public event posters and private signed-URL PDF materials |
| **Validation** | Zod | Strict runtime validation for forms, URL allowlists, and Server Actions |
| **Certificate PDF** | `pdf-lib` (server-side) + `qrcode` | Fast, serverless-friendly dynamic PDF stamping with embedded verification QR |
| **Charts (Admin)** | Recharts | Clean, responsive revenue and registration charts matching design tokens |
| **Testing** | Vitest (unit/domain logic) + Playwright (E2E critical flows) | Validates seat-hold race conditions, embed URL sanitization, and checkout flows |

### 6.3 Next.js App Router Structure

```text
src/
├── app/
│   ├── (public)/
│   │   ├── page.tsx                        # Landing Page
│   │   ├── events/
│   │   │   ├── page.tsx                    # Full Event Catalog (Online & Offline)
│   │   │   └── [slug]/page.tsx             # Event Detail + Package Selector
│   │   ├── tentang-kami/page.tsx           # About RuangAI by CODEPOLITAN
│   │   └── verify/[code]/page.tsx          # Public Certificate Verification
│   ├── (auth)/
│   │   ├── login/page.tsx                  # Single-button "Lanjutkan dengan Google"
│   │   └── auth/callback/route.ts          # Supabase OAuth callback + intent redirect
│   ├── checkout/
│   │   └── [orderId]/page.tsx              # Simulated Checkout Page
│   ├── (participant)/
│   │   └── dashboard/
│   │       ├── layout.tsx                  # Participant Operate Sidebar + Auth Guard
│   │       ├── page.tsx                    # Event Saya (Upcoming / Pending / Completed)
│   │       ├── events/[registrationId]/page.tsx # Event Room (Access, PDF, Video, Cert)
│   │       ├── transactions/page.tsx       # Order History & Receipt
│   │       └── profile/page.tsx            # Certificate Name & WhatsApp
│   ├── (admin)/
│   │   └── admin/
│   │       ├── layout.tsx                  # Admin Operate Sidebar + Admin Role Guard
│   │       ├── page.tsx                    # KPI Overview & Trends
│   │       ├── events/
│   │       │   ├── page.tsx                # Event List
│   │       │   ├── new/page.tsx            # Create Event
│   │       │   └── [id]/page.tsx           # Edit Event, Tiers, PDFs, Videos, Complete
│   │       ├── registrations/page.tsx      # Registrant Directory & CSV Export
│   │       ├── finance/page.tsx            # Revenue & Transaction Ledger
│   │       ├── reports/page.tsx            # Analytics & Reports
│   │       └── users/page.tsx              # Role Management (super_admin)
│   └── api/
│       ├── materials/[id]/download/route.ts    # Signed URL generator (auth + ownership check)
│       ├── certificates/[code]/pdf/route.ts    # On-demand Certificate PDF generator
│       └── admin/export/route.ts               # Admin CSV export (registrants & finance)
├── lib/
│   ├── supabase/                           # client.ts, server.ts, middleware.ts, admin.ts
│   ├── payments/                           # types.ts (PaymentProvider), simulated.ts
│   ├── video/                              # embed.ts (YouTube, Bunny Stream, Vimeo parser)
│   ├── certificates/                       # generator.ts (pdf-lib + QR)
│   └── validators/                         # Zod schemas
└── components/
    ├── ui/                                 # Design system primitives
    ├── public/                             # Hero, EventCard, PackageSelector, FAQ
    ├── dashboard/                          # EventRoomTabs, VideoPlayer, TicketQR
    └── admin/                              # KPICards, RevenueChart, EventForm
```

### 6.4 Video Embed Normalizer Specification
Admin pastes a raw URL; `src/lib/video/embed.ts` validates the hostname against a strict allowlist before saving and converts it to a normalized iframe source:
- **YouTube:** `youtube.com/watch?v=ID`, `youtu.be/ID`, `youtube.com/live/ID` -> `https://www.youtube-nocookie.com/embed/ID?rel=0`
- **Bunny Stream:** `iframe.mediadelivery.net/play/{libId}/{videoId}` or `iframe.mediadelivery.net/embed/{libId}/{videoId}` -> `https://iframe.mediadelivery.net/embed/{libId}/{videoId}`
- **Vimeo:** `vimeo.com/{videoId}` -> `https://player.vimeo.com/video/{videoId}`
- Any unrecognized domain or `javascript:` URI is rejected with a clear validation error to prevent XSS or arbitrary iframe injection.

---

## 7. Database Schema (Supabase PostgreSQL)

### 7.1 Entity-Relationship Overview

```mermaid
erDiagram
    profiles ||--o{ orders : places
    profiles ||--o{ registrations : holds
    events ||--|{ event_tiers : defines
    events ||--o{ event_materials : contains
    events ||--o{ event_recordings : contains
    events ||--o{ registrations : receives
    event_tiers ||--o{ orders : selected_in
    event_tiers ||--o{ registrations : grants
    orders ||--o| registrations : activates
    registrations ||--o| certificates : earns
```

### 7.2 Core Tables

1. **`profiles`** (1:1 with `auth.users`)
   - `id` (`uuid`, PK, FK -> `auth.users.id` ON DELETE CASCADE)
   - `email` (`text`, UNIQUE, NOT NULL)
   - `full_name` (`text`, NOT NULL)
   - `certificate_name` (`text`, NOT NULL — defaults to `full_name`)
   - `avatar_url` (`text`)
   - `whatsapp_number` (`text`)
   - `occupation` (`text`)
   - `organization` (`text`)
   - `role` (`text`, CHECK IN `('participant', 'admin', 'super_admin')`, DEFAULT `'participant'`)
   - `created_at`, `updated_at` (`timestamptz`)

2. **`events`**
   - `id` (`uuid`, PK)
   - `slug` (`text`, UNIQUE, NOT NULL)
   - `title` (`text`, NOT NULL)
   - `subtitle` (`text`)
   - `description` (`text`, NOT NULL)
   - `category` (`text`, CHECK IN `('webinar', 'bootcamp', 'ai_update', 'workshop')`, NOT NULL)
   - `format` (`text`, CHECK IN `('online', 'offline')`, NOT NULL)
   - `status` (`text`, CHECK IN `('draft', 'published', 'completed', 'archived')`, DEFAULT `'draft'`)
   - `banner_url` (`text`)
   - `start_at` (`timestamptz`, NOT NULL)
   - `end_at` (`timestamptz`, NOT NULL)
   - `registration_closes_at` (`timestamptz`)
   - `learning_points` (`jsonb`, DEFAULT `'[]'`)
   - `speaker_name` (`text`)
   - `speaker_role` (`text`)
   - `speaker_avatar_url` (`text`)
   - `meeting_platform` (`text` — e.g., `'Zoom'`, `'Google Meet'`)
   - `meeting_url` (`text` — Online only; protected via RLS/server queries)
   - `meeting_passcode` (`text`)
   - `venue_name` (`text` — Offline only)
   - `venue_city` (`text`)
   - `venue_address` (`text`)
   - `maps_url` (`text`)
   - `certificate_signer_name` (`text`, DEFAULT `'Tim RuangAI by CODEPOLITAN'`)
   - `certificate_signer_role` (`text`, DEFAULT `'Program Director'`)
   - `completed_at` (`timestamptz`)
   - `created_by` (`uuid`, FK -> `profiles.id`)
   - `created_at`, `updated_at` (`timestamptz`)

3. **`event_tiers`**
   - `id` (`uuid`, PK)
   - `event_id` (`uuid`, FK -> `events.id` ON DELETE CASCADE)
   - `name` (`text`, NOT NULL — e.g., `'Reguler'`, `'Premium'`, `'Single Session'`)
   - `price` (`integer`, NOT NULL, CHECK `price >= 0` — IDR integer)
   - `quota` (`integer`, NOT NULL, CHECK `quota > 0`)
   - `seats_reserved` (`integer`, NOT NULL, DEFAULT `0`, CHECK `seats_reserved >= 0`)
   - `benefits` (`jsonb`, DEFAULT `'[]'`)
   - `includes_materials` (`boolean`, DEFAULT `true`)
   - `includes_recording` (`boolean`, DEFAULT `true`)
   - `sort_order` (`integer`, DEFAULT `0`)
   - `created_at` (`timestamptz`)

4. **`orders`**
   - `id` (`uuid`, PK)
   - `invoice_number` (`text`, UNIQUE, NOT NULL — e.g., `INV-RAI-202611-0001`)
   - `user_id` (`uuid`, FK -> `profiles.id`, NOT NULL)
   - `event_id` (`uuid`, FK -> `events.id`, NOT NULL)
   - `tier_id` (`uuid`, FK -> `event_tiers.id`, NOT NULL)
   - `unit_price` (`integer`, NOT NULL — immutable price snapshot at checkout)
   - `discount_amount` (`integer`, NOT NULL, DEFAULT `0`)
   - `total_amount` (`integer`, NOT NULL)
   - `voucher_code` (`text`)
   - `payment_provider` (`text`, NOT NULL, DEFAULT `'simulated'`)
   - `payment_method` (`text` — e.g., `'qris'`, `'va_bca'`, `'ewallet'`, `'free'`)
   - `provider_reference` (`text`)
   - `status` (`text`, CHECK IN `('pending', 'paid', 'failed', 'expired', 'refunded')`, DEFAULT `'pending'`)
   - `expires_at` (`timestamptz`, NOT NULL)
   - `paid_at` (`timestamptz`)
   - `created_at`, `updated_at` (`timestamptz`)

5. **`registrations`**
   - `id` (`uuid`, PK)
   - `ticket_code` (`text`, UNIQUE, NOT NULL — e.g., `RAI-2026-8F4K2`)
   - `user_id` (`uuid`, FK -> `profiles.id`, NOT NULL)
   - `event_id` (`uuid`, FK -> `events.id`, NOT NULL)
   - `tier_id` (`uuid`, FK -> `event_tiers.id`, NOT NULL)
   - `order_id` (`uuid`, UNIQUE, FK -> `orders.id`, NOT NULL)
   - `status` (`text`, CHECK IN `('confirmed', 'cancelled')`, DEFAULT `'confirmed'`)
   - `checked_in_at` (`timestamptz` — optional for offline check-in)
   - `created_at` (`timestamptz`)
   - UNIQUE constraint on `(user_id, event_id)` where `status = 'confirmed'` to prevent duplicate confirmed tickets per user per event.

6. **`event_materials`**
   - `id` (`uuid`, PK)
   - `event_id` (`uuid`, FK -> `events.id` ON DELETE CASCADE)
   - `title` (`text`, NOT NULL)
   - `description` (`text`)
   - `storage_path` (`text`, NOT NULL — object path in private bucket `event-materials`)
   - `file_size_bytes` (`bigint`)
   - `sort_order` (`integer`, DEFAULT `0`)
   - `created_at` (`timestamptz`)

7. **`event_recordings`**
   - `id` (`uuid`, PK)
   - `event_id` (`uuid`, FK -> `events.id` ON DELETE CASCADE)
   - `title` (`text`, NOT NULL)
   - `provider` (`text`, CHECK IN `('youtube', 'bunny', 'vimeo')`, NOT NULL)
   - `raw_url` (`text`, NOT NULL)
   - `embed_url` (`text`, NOT NULL)
   - `duration_label` (`text`)
   - `sort_order` (`integer`, DEFAULT `0`)
   - `created_at` (`timestamptz`)

8. **`certificates`**
   - `id` (`uuid`, PK)
   - `certificate_code` (`text`, UNIQUE, NOT NULL — e.g., `CERT-RAI-2026-X92M4`)
   - `registration_id` (`uuid`, UNIQUE, FK -> `registrations.id` ON DELETE CASCADE)
   - `user_id` (`uuid`, FK -> `profiles.id`, NOT NULL)
   - `event_id` (`uuid`, FK -> `events.id`, NOT NULL)
   - `recipient_name` (`text`, NOT NULL — snapshot of `profiles.certificate_name`, refreshable if user updates name)
   - `issued_at` (`timestamptz`, NOT NULL, DEFAULT `now()`)

9. **`vouchers`** (optional MVP-light)
   - `id` (`uuid`, PK), `code` (`text`, UNIQUE), `event_id` (`uuid`, nullable for global), `discount_type` (`'percent' | 'fixed'`), `discount_value` (`integer`), `max_uses` (`integer`), `used_count` (`integer`, DEFAULT `0`), `valid_until` (`timestamptz`), `is_active` (`boolean`, DEFAULT `true`).

10. **`audit_logs`**
    - `id` (`uuid`, PK), `actor_id` (`uuid`, FK -> `profiles.id`), `action` (`text`), `target_type` (`text`), `target_id` (`text`), `metadata` (`jsonb`), `created_at` (`timestamptz`).

### 7.3 Row Level Security (RLS) & Storage Security
- **`events` & `event_tiers`:** Public `SELECT` for `status IN ('published', 'completed')`. Sensitive columns (`meeting_url`, `meeting_passcode`) are omitted from public queries and fetched only via server-side queries that verify an active `registrations` row. Full CRUD for `admin` / `super_admin`.
- **`orders` & `registrations`:** Users `SELECT` only their own rows (`auth.uid() = user_id`). Mutations (`INSERT` / `UPDATE`) execute through controlled Server Actions / RPC functions to enforce atomic seat holds and payment integrity. Admins `SELECT` all rows.
- **`event_materials` & `event_recordings`:** Readable only by users who have a `confirmed` registration for `event_id` (and matching tier entitlement) or by admins.
- **`certificates`:** Public `SELECT` by exact `certificate_code` via a safe server query for `/verify/[code]`; participants read all their own certificates.
- **Storage Buckets:**
  - `event-assets` (Public): Event posters, speaker avatars. Write restricted to `admin` / `super_admin`.
  - `event-materials` (Private): PDF files. No direct public read. Downloads exclusively served via `/api/materials/[id]/download` issuing short-lived (300s) Signed URLs after server-side ownership check.

### 7.4 Atomic Seat Reservation Strategy
- A PostgreSQL function `reserve_event_seat(p_user_id, p_event_id, p_tier_id, p_voucher_code)` executes inside a single transaction with `SELECT ... FOR UPDATE` on `event_tiers`:
  1. Releases any expired pending orders (`status = 'pending' AND expires_at < now()`) for that tier first.
  2. Verifies `seats_reserved < quota`.
  3. Increments `seats_reserved` by 1 and creates the `orders` row.
  4. If `total_amount = 0`, immediately marks `orders.status = 'paid'` and inserts `registrations`.
- This eliminates double-booking race conditions for limited-seat Offline workshops.

---

## 8. Non-Functional Requirements & Edge Cases

- **Performance & SEO:**
  - Public landing and event detail pages target LCP < 2.5s and CLS < 0.1.
  - Dynamic `generateMetadata` on `/events/[slug]` generates rich title, description, and Open Graph tags for WhatsApp and social sharing.
- **Key Edge Cases Handled:**
  - **Price changes after purchase:** `orders.unit_price` snapshots the price at checkout; editing `event_tiers.price` later never alters historical revenue reports.
  - **Duplicate registration attempt:** If user already has a `pending` order for the same event, redirect them to resume that order; if already `confirmed`, display "Kamu sudah terdaftar" with direct link to Event Room.
  - **Expired simulation checkout:** Attempting to click "Simulasi Bayar" after `expires_at` returns a clear expired notice and prompts creating a new order if seats remain.
  - **Event marked completed:** Automatically creates missing `certificates` rows for all `confirmed` participants idempotently (`ON CONFLICT (registration_id) DO NOTHING`).
  - **Invalid recording URL:** Rejects unsupported domains or malformed links at save time in Admin Panel with immediate feedback.

---

## 9. Implementation Roadmap & Milestones

| Milestone | Scope | Key Acceptance Criteria |
|---|---|---|
| **M1 — Foundation & Auth** | Next.js project init, Tailwind + `DESIGN.md` tokens, Supabase schema + RLS + Storage setup, Single-button Google OAuth, RBAC middleware | User signs in/up with 1 Google click; profile auto-created; `/admin` blocks non-admin users |
| **M2 — Public Storefront** | Landing Page (`/`), Full Catalog (`/events`), Event Detail (`/events/[slug]`), About Page (`/tentang-kami`) | Online & Offline events render cleanly with official RuangAI palette, logo, filters, and package selector |
| **M3 — Checkout & Simulation** | Atomic seat-hold RPC, `SimulatedPaymentProvider`, Checkout page (`/checkout/[orderId]`), Free event fast-path | Paid flow simulates Lunas/Gagal/Expired accurately; free event confirms immediately; quota never oversells |
| **M4 — Participant Dashboard** | Event Saya tabs, Event Room (Online link / Offline QR e-ticket), Signed PDF downloads, Sanitized Video Embeds, Auto Certificate PDF + `/verify/[code]` | Confirmed user downloads PDF safely, watches YouTube/Bunny embed, and downloads participation certificate once event is completed |
| **M5 — Admin Panel & Reports** | Admin KPI overview, Event CRUD (Online/Offline + PDF upload + Video link paste + Complete Event action), Registrants + CSV, Finance & Analytics charts | Admin creates event end-to-end, marks completed to unlock certificates, views accurate revenue breakdown, and exports CSV |
| **M6 — QA, Polish & Hardening** | Accessibility audit (WCAG AA contrast & keyboard nav), responsive QA, E2E test suite, security review | Zero console errors, all protected endpoints reject unauthorized access, Core Web Vitals green |

### Phase 2 Upgrade Path (Post-MVP)
1. Swap `SimulatedPaymentProvider` with `MidtransProvider` or `XenditProvider` + live webhook endpoint `/api/webhooks/payment`.
2. Enable automated transactional emails via Resend (ticket confirmation, H-1 reminder, recording & certificate ready alerts).
3. Add live QR scanner camera interface in Admin Panel for on-site Offline event check-in.
