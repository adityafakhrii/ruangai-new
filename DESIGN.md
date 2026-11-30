---
name: RuangAI by CODEPOLITAN
description: Editorial warmth meets practical AI clarity — an event-first learning platform pairing sunlit alabaster canvases, cerulean brand structure, and tangerine action cues.
colors:
  cerulean-sky: "#7BBEDE"
  cerulean-deep: "#2D6E8E"
  soft-mist: "#C9E5F0"
  warm-alabaster: "#FBF8F1"
  vibrant-tangerine: "#F96E2B"
  tangerine-deep: "#D95314"
  soft-apricot: "#FFE4D7"
  charcoal-ink: "#3A3A3A"
  slate-body: "#666666"
  cool-stone: "#B3B3B3"
  whisper-border: "#F2F2F2"
  pure-white: "#FFFFFF"
  status-success: "#1F7A4C"
  status-success-bg: "#E8F6EE"
  status-warning: "#B25E09"
  status-warning-bg: "#FEF4E5"
  status-danger: "#C6362F"
  status-danger-bg: "#FDECEC"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.045em"
  headline:
    fontFamily: "Plus Jakarta Sans, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: "-0.035em"
  title:
    fontFamily: "Plus Jakarta Sans, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.28
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "0em"
  label:
    fontFamily: "Plus Jakarta Sans, Inter, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.08em"
rounded:
  sm: "8px"
  md: "12px"
  lg: "18px"
  xl: "24px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  2xl: "80px"
components:
  button-cta:
    backgroundColor: "{colors.vibrant-tangerine}"
    textColor: "{colors.pure-white}"
    rounded: "{rounded.pill}"
    padding: "14px 24px"
  button-cta-hover:
    backgroundColor: "{colors.tangerine-deep}"
    textColor: "{colors.pure-white}"
    rounded: "{rounded.pill}"
    padding: "14px 24px"
  button-primary-soft:
    backgroundColor: "{colors.soft-mist}"
    textColor: "{colors.cerulean-deep}"
    rounded: "{rounded.pill}"
    padding: "12px 20px"
  button-google-auth:
    backgroundColor: "{colors.pure-white}"
    textColor: "{colors.charcoal-ink}"
    rounded: "{rounded.pill}"
    padding: "14px 24px"
    height: "52px"
  button-dashboard-primary:
    backgroundColor: "{colors.cerulean-deep}"
    textColor: "{colors.pure-white}"
    rounded: "{rounded.sm}"
    padding: "10px 18px"
  card-event:
    backgroundColor: "{colors.pure-white}"
    textColor: "{colors.charcoal-ink}"
    rounded: "{rounded.lg}"
    padding: "16px"
  card-dashboard:
    backgroundColor: "{colors.pure-white}"
    textColor: "{colors.charcoal-ink}"
    rounded: "{rounded.md}"
    padding: "20px"
  badge-online:
    backgroundColor: "{colors.soft-mist}"
    textColor: "{colors.cerulean-deep}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  badge-offline:
    backgroundColor: "{colors.soft-apricot}"
    textColor: "{colors.tangerine-deep}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
  input-default:
    backgroundColor: "{colors.pure-white}"
    textColor: "{colors.charcoal-ink}"
    rounded: "{rounded.sm}"
    padding: "11px 14px"
    height: "44px"
---

# Design System: RuangAI by CODEPOLITAN

## Overview

**Creative North Star: "The Sunlit Studio Classroom"**

RuangAI by CODEPOLITAN rejects the dark-neon, cyberpunk clichés of generic AI websites. Instead, it embodies a bright, welcoming studio classroom where everyday professionals, creators, and teams learn practical AI without intimidation. Warm Alabaster paper surfaces create a calm, editorial atmosphere, crisp Cerulean Sky accents give the platform technological clarity and brand recognition, and Vibrant Tangerine calls to action focus attention strictly on registering and participating.

The design system inherits the structured editorial pacing, modular event cards, and clear detail-to-checkout rhythm established in `.reference/ruangai-homepage-v7.html` and `.reference/ruangai-tentang-kami-v7.html`, while completely replacing their temporary green placeholder palette with RuangAI's official brand identity from `.reference/Group 6621.png` and `.reference/logo.png`.

To serve both discovery and daily workflow without visual whiplash, the system operates in two cohesive surface modes:
- **Persuade Mode (Landing Page, Event Catalog, Event Detail, About Us):** Generous vertical breathing room, expressive display typography, pill-shaped buttons, and sunlit alabaster section bands that invite browsing and registration.
- **Operate Mode (Participant Dashboard, Checkout, Admin Panel):** Disciplined density, crisp white workspaces framed by whisper-thin hairlines, tighter corner radii, clear semantic status pills, and tabular numeric alignment for schedules, ticket codes, and revenue tables.

**Key Characteristics:**
- Sunlit editorial paper background paired with crisp pure-white elevated cards.
- Instant visual distinction between **Online** (cool cerulean mist) and **Offline** (warm apricot tangerine) events.
- Accessible contrast discipline that honors all eight official palette hexes while introducing three high-contrast companion shades for legibility.
- Frictionless single-button Google authentication and clutter-free learning rooms.

---

## Colors

The palette is anchored in the eight official RuangAI brand colors (`Group 6621.png`), augmented with three WCAG AA contrast derivatives (`cerulean-deep`, `tangerine-deep`, `slate-body`) and muted operational status colors for dashboard tables and alerts.

### Primary
- **Cerulean Sky** (`#7BBEDE`): Official brand mark color (the hexagonal RuangAI emblem). Used for brand identity, icon accents, active progress bars, chart primary series, and decorative structural cues. Never used as small text on white or as a background for small white text.
- **Cerulean Deep** (`#2D6E8E`): High-contrast accessible derivative of Cerulean Sky (contrast > 5.5:1 on white). Used for interactive text links, eyebrow labels, active navigation states, `ONLINE` badge typography, and primary dashboard action buttons.
- **Soft Mist** (`#C9E5F0`): Official light primary tint. Used as the background surface for `ONLINE` format badges, informational callouts, selected filter chips, and gentle hero accent highlights.

### Secondary
- **Vibrant Tangerine** (`#F96E2B`): Official conversion and energy accent. Reserved for high-intent primary actions (`Daftar Sekarang`, `Lanjutkan Pembayaran`, `Jelajahi Event`), countdown emphasis, and key highlight accents.
- **Tangerine Deep** (`#D95314`): High-contrast accessible hover/active derivative of Vibrant Tangerine (contrast > 4.5:1 with white text). Used for hover/pressed states on CTA buttons and typography inside `OFFLINE` badges.
- **Soft Apricot** (`#FFE4D7`): Official light secondary tint. Used as the background surface for `OFFLINE` format badges, low-quota urgency banners, and warm decorative callouts.

### Neutral
- **Warm Alabaster** (`#FBF8F1`): Official ultra-light signature canvas. Used as the default page background across public editorial sections and subtle dashboard workspace backdrops.
- **Pure White** (`#FFFFFF`): Elevated content container surface for event cards, checkout panels, dashboard cards, modals, and form inputs.
- **Charcoal Ink** (`#3A3A3A`): Official primary heading and high-emphasis body copy color. Delivers warm, readable dark contrast without harsh pure black.
- **Slate Body** (`#666666`): Accessible secondary body text derivative (contrast > 5.7:1 on white and > 5.4:1 on Warm Alabaster). Used for event descriptions, subtitles, metadata labels, and table secondary columns.
- **Cool Stone** (`#B3B3B3`): Official light neutral. Restricted strictly to input placeholders, disabled UI states, and non-essential decorative dividers; never used for readable body copy.
- **Whisper Border** (`#F2F2F2`): Official hairline border and subtle divider color separating cards, table rows, and navigation bars.

### Semantic Status (Operate Mode Only)
- **Verified Green** (`#1F7A4C` text on `#E8F6EE` fill): Paid orders, confirmed tickets, completed events, and valid certificates.
- **Pending Amber** (`#B25E09` text on `#FEF4E5` fill): Pending payments, awaiting-completion events, and seat-hold countdowns.
- **Alert Coral** (`#C6362F` text on `#FDECEC` fill): Failed/expired orders, sold-out states, and destructive admin actions.

### Named Rules
**The 80/15/5 Canvas Rule.** At least 80% of every screen remains calm Warm Alabaster or Pure White neutral surfaces. Cerulean Sky and Soft Mist occupy up to 15% for brand anchoring and informational structure. Vibrant Tangerine is rationed to 5% or less so every conversion button commands immediate eye focus.

**The Contrast Guardrail Rule.** Small text (below 18px) must never sit in white on `#7BBEDE` or in `#B3B3B3` on `#FFFFFF`. Always pair Soft Mist fills with Cerulean Deep text, Soft Apricot fills with Tangerine Deep text, and body paragraphs with Charcoal Ink or Slate Body.

**The Format Color Coding Rule.** Online events consistently signal cool Cerulean Mist (`#C9E5F0` / `#2D6E8E`); Offline events consistently signal warm Soft Apricot (`#FFE4D7` / `#D95314`). Visitors should distinguish Online vs. Offline at a glance across landing cards, catalog filters, event details, and admin tables.

---

## Typography

**Display & Heading Font:** Plus Jakarta Sans (fallback: Inter, system-ui, sans-serif)
**Body & Interface Font:** Inter (fallback: system-ui, sans-serif)
**Numeric & Metric Treatment:** `font-variant-numeric: tabular-nums` on all prices (IDR), countdowns, seat quotas, ticket codes, and admin revenue figures.

**Character:** Plus Jakarta Sans brings friendly geometric warmth tailored to Indonesian copy and strong editorial headlines, while Inter delivers razor-sharp legibility across dense event schedules, checkout breakdowns, and financial tables.

### Hierarchy
- **Display** (`800`, responsive `2.5rem` to `3.75rem`, line-height `1.04`, tracking `-0.045em`): Hero headline on the landing page and About page only.
- **Headline** (`800`, `1.875rem` to `2.25rem`, line-height `1.12`, tracking `-0.035em`): Major landing page section titles and Event Detail page H1.
- **Title** (`700`, `1.125rem` to `1.375rem`, line-height `1.28`, tracking `-0.02em`): Event card titles, dashboard page titles, modal headers, and card group headings.
- **Body** (`400` / `500`, `0.9375rem` to `1rem`, line-height `1.6`): Descriptions, syllabus items, FAQ answers, and dashboard table text. Keep long editorial copy between `55ch` and `70ch` max line length.
- **Label** (`700`, `0.75rem`, line-height `1.2`, tracking `0.08em`, uppercase for eyebrows/badges): Section eyebrows, format badges (`ONLINE` / `OFFLINE`), category tags, and table column headers.

### Named Rules
**The Tabular Money Rule.** Every Rupiah figure (`Rp 79.000`, `Rp 14.250.000`), countdown digit, and seat counter must apply `tabular-nums` so numbers align vertically in pricing cards and financial reports and never jitter during live countdown ticks.

---

## Layout

### Spatial Model & Grids
- **Public Persuade Container:** Centered maximum width of `1160px` with `24px` horizontal gutters on mobile and `32px` on desktop, preserving the balanced proportions of `.reference/ruangai-homepage-v7.html`.
- **Public Section Rhythm:** Alternate Warm Alabaster (`#FBF8F1`) and Pure White (`#FFFFFF`) full-bleed bands with generous vertical padding (`72px` to `96px` on desktop, `48px` to `56px` on mobile) to separate narrative chapters cleanly without heavy divider lines.
- **Event Catalog Grid:** 3-column balanced card grid on desktop (`>= 1024px`), 2-column on tablet (`640px` to `1023px`), and 1-column on mobile (`< 640px`), with a `20px` to `24px` gap.
- **Event Detail Layout:** Asymmetric 2-column desktop split (`1.6fr` content column for syllabus, speaker, and packages; `1fr` sticky checkout summary aside). On mobile, the aside collapses cleanly into a persistent bottom sticky CTA bar.
- **Dashboard Operate Shell (Participant & Admin):** Fixed `248px` left sidebar on desktop (collapsible slide-over drawer on mobile) paired with a fluid main workspace capped at `1320px` max width and `24px` to `32px` content padding.

### Responsive Breakpoints
- **Mobile:** `< 640px` (single column, stacked cards, mobile drawer nav, bottom sticky checkout bar).
- **Tablet:** `640px` to `1023px` (2-column grids, collapsible dashboard drawer).
- **Desktop:** `>= 1024px` (3-column catalog grid, split event detail + sticky summary, persistent dashboard sidebar).

---

## Elevation & Depth

RuangAI uses a **tonal-first layering strategy** reinforced by whisper-soft, cool-tinted shadows rather than heavy black drop shadows. Separation primarily comes from placing Pure White (`#FFFFFF`) cards atop Warm Alabaster (`#FBF8F1`) surfaces bordered by Whisper Border (`#F2F2F2`).

### Shadow Vocabulary
- **Card Rest Shadow** (`0 4px 16px rgba(45, 110, 142, 0.05)`): Barely perceptible lift on public event cards and floating summaries.
- **Card Hover Lift** (`0 14px 34px rgba(45, 110, 142, 0.11)` paired with `-3px` vertical translation): Applied only on interactive cards when hovered.
- **Primary CTA Glow** (`0 8px 20px rgba(249, 110, 43, 0.22)`): Subtle warm halo beneath primary Vibrant Tangerine conversion buttons on public surfaces.
- **Sticky Overlay / Modal** (`0 20px 50px rgba(58, 58, 58, 0.14)`): Reserved for authentication modals, confirmation dialogs, and mobile sticky bars.

### Named Rules
**The Quiet Dashboard Rule.** Inside Participant and Admin dashboards (Operate Mode), cards sit flat with a `1px solid #F2F2F2` hairline border and no ambient drop shadow at rest. Reserve elevation solely for dropdown menus, modals, and toast notifications.

---

## Shapes

The form language translates the friendly, contemporary feel of `.reference/ruangai-homepage-v7.html` into a strict four-step radius discipline:

- **Pill Capsules (`9999px`):** Public CTA buttons, filter chips, Online/Offline format badges, status pills, and the single Google authentication button.
- **Generously Rounded Editorial Containers (`24px`):** Hero feature showcase panels, section highlight callout banners, and modals.
- **Softly Rounded Event Cards (`18px`):** Public event cards, testimonial cards, and Event Detail package cards; inner card poster thumbnails nest cleanly at `12px` radius (`outer radius - inner padding`).
- **Crisp Operational Surfaces (`12px` cards, `8px` inputs & dashboard buttons):** Dashboard KPI tiles, Event Room panels, data tables, form inputs, and admin action buttons—signaling precision and utility without losing warmth.

### Logo Usage & Safe Area
- Use the official full horizontal lockup (`.reference/logo.png` — hexagonal Cerulean Sky `R` + `RuangAI By CODEPOLITAN`) in the public navigation bar (`height: 36px` to `40px`) and footer.
- Never recolor, stretch, add drop shadows to, or place the logo over low-contrast blue backgrounds. Always place it on Pure White (`#FFFFFF`) or Warm Alabaster (`#FBF8F1`) with clear space equal to at least half the hexagon's height on all sides.
- Inside compact dashboard sidebars or mobile headers, a clean square hexagonal `R` mark + `RuangAI` wordmark may be used while preserving the exact `#7BBEDE` hue.

---

## Components

### Buttons
Friendly pills on public marketing pages; crisp, compact controls inside dashboards.
- **Primary CTA (Public):** Pill-shaped (`9999px`), Vibrant Tangerine (`#F96E2B`) fill, Pure White bold text, `14px 24px` padding. Hover transitions smoothly to Tangerine Deep (`#D95314`) with a subtle `-1px` lift.
- **Secondary Soft (Public):** Pill-shaped (`9999px`), Soft Mist (`#C9E5F0`) fill, Cerulean Deep (`#2D6E8E`) bold text. Used for secondary exploratory actions (`Lihat Detail`, `Pelajari Alur`).
- **Outline / Ghost:** Pill-shaped (`9999px`) on public or `8px` on dashboard, transparent or Pure White fill with `1px solid #E2E6E9` border and Charcoal Ink text. Hover shifts background to Warm Alabaster.
- **Dashboard Primary Action:** `8px` radius, Cerulean Deep (`#2D6E8E`) fill, Pure White text, `10px 18px` padding (e.g., `Simpan Event`, `Unggah PDF`, `Ekspor CSV`). Tangerine is reserved in dashboards only for standout conversion or publish triggers.

### Single Google Authentication Button
The sole authentication entry point across the entire platform.
- **Style:** Full-width or centered pill (`9999px`), `52px` height, Pure White (`#FFFFFF`) surface, `1.5px solid #E5E7EB` crisp border, official multi-color Google "G" SVG icon on the left, Charcoal Ink (`#3A3A3A`) medium-bold label `"Lanjutkan dengan Google"`.
- **Hover / Focus:** Border tints to Cerulean Sky (`#7BBEDE`), background shifts to subtle `#F8FCFE`, and displays a clear `2px` Cerulean Deep focus ring.
- **Context Copy:** Always paired with reassuring microcopy below: *"Otomatis masuk atau daftar akun baru dengan akun Google kamu."* Never accompanied by email/password inputs.

### Event Cards (Online & Offline)
The core building block of the storefront, adapted directly from the `v7` card rhythm.
- **Container:** Pure White (`#FFFFFF`), `18px` corner radius, `1px solid #F2F2F2` border, subtle rest shadow, hover lift `-3px`.
- **Media Header:** `16:9` or `168px` height rounded inner poster (`12px` radius) with top-left Format Badge (`ONLINE` in Soft Mist + Cerulean Deep text, or `OFFLINE` in Soft Apricot + Tangerine Deep text) and top-right Category pill (`WEBINAR`, `BOOTCAMP`, `AI UPDATE`, `WORKSHOP`).
- **Body:** Event title in Charcoal Ink (`2-line` clamp), concise metadata rows with minimalist icons (Date & WIB time; platform or city venue for Offline; live countdown chip for imminent events).
- **Footer:** Left side shows tabular starting price (`Mulai Rp 79.000` or green `GRATIS`) plus remaining seats pill when `< 20%` left; right side shows Vibrant Tangerine `Daftar` CTA button.

### Package Selection Cards (Event Detail)
- **Default State:** Pure White (`#FFFFFF`), `14px` radius, `1.5px solid #EAECEF`, displaying package label, bold tabular price, seat availability, and benefit checklist with Cerulean Deep checkmarks.
- **Selected State:** Crisp `2px solid #2D6E8E` border, soft `#F3FAFD` tinted header/fill, active radio indicator in Cerulean Deep, and clear elevation. Avoid pitch-black selected blocks that clash with the sunlit classroom aesthetic.

### Chips & Status Badges
- **Filter Chips:** Pill-shaped (`9999px`), Pure White with hairline border at rest; Soft Mist (`#C9E5F0`) fill with Cerulean Deep text and `#7BBEDE` border when active.
- **Order & Registration Status Pills:** Compact `9999px` pills (`4px 10px`, `12px` semibold) strictly following the Semantic Status palette (`Lunas / Terkonfirmasi` green, `Menunggu Pembayaran` amber, `Gagal / Kedaluwarsa` coral).

### Inputs & Forms
- **Default:** Pure White (`#FFFFFF`), `8px` radius, `1px solid #DCDFE4` border, `44px` height, Charcoal Ink text, Cool Stone (`#B3B3B3`) placeholder.
- **Focus:** `1.5px solid #2D6E8E` border paired with a soft `3px rgba(123, 190, 222, 0.35)` outer halo.
- **Validation Error:** Alert Coral (`#C6362F`) border and inline helper text directly beneath the field.

### Navigation & Dashboard Sidebar
- **Public Sticky Navbar:** Translucent Warm Alabaster (`rgba(251, 248, 241, 0.9)`) with subtle backdrop blur and `1px solid #F2F2F2` bottom border, `76px` height. Left: official RuangAI logo; Center: clean text links; Right: `Masuk dengan Google` pill button or logged-in user avatar dropdown (`Dashboard Saya`, `Admin Panel` if admin, `Keluar`).
- **Operate Sidebar (Participant & Admin):** Pure White (`#FFFFFF`) background with `1px solid #F2F2F2` right border. Active navigation item uses Soft Mist (`#C9E5F0` at 55% tint) pill-rectangle (`10px` radius) with Cerulean Deep icon and bold text.

### Participant Event Room Asset Cards
- **PDF Material Row:** Clean white horizontal card (`12px` radius, hairline border) showing PDF document icon in Soft Apricot tint, file title, file size, and right-aligned `Unduh PDF` button.
- **Recording Player Container:** Full-width `16:9` aspect-ratio frame (`14px` radius) with dark neutral canvas behind the embedded YouTube/Bunny/Vimeo player, paired with a clean session playlist selector when multiple recordings exist.
- **Certificate Card:** Editorial framed card on Warm Alabaster with subtle Cerulean Sky geometric border motifs echoing the hexagonal logo, displaying recipient name, serial number, `Unduh Sertifikat PDF` (Vibrant Tangerine CTA), and `Salin Link Verifikasi` (Secondary outline).

### Admin KPI & Financial Tables
- **KPI Metric Cards:** Flat Pure White (`12px` radius, `1px solid #F2F2F2`), top row label in Slate Body + subtle icon badge in Soft Mist/Soft Apricot, large tabular figure in Charcoal Ink (`28px` bold), and compact trend pill.
- **Data Tables:** Pure White container (`12px` radius), `#F9FAFB` uppercase `11px` header row, `52px` comfortable row height, `1px solid #F2F2F2` row dividers, tabular right-aligned currency columns, and clean horizontal scroll on smaller screens.

---

## Do's and Don'ts

### Do:
- **Do** use the exact eight colors from `.reference/Group 6621.png` as the visual backbone and apply the three approved contrast derivatives (`#2D6E8E`, `#D95314`, `#666666`) wherever small text or hover contrast demands WCAG AA compliance.
- **Do** preserve the clean editorial layout rhythm and conversion clarity from `.reference/ruangai-homepage-v7.html` while adapting every surface to RuangAI's sunlit alabaster, cerulean, and tangerine identity.
- **Do** differentiate Online (`#C9E5F0` / `#2D6E8E`) and Offline (`#FFE4D7` / `#D95314`) events visually on every card, detail page, and dashboard list.
- **Do** keep authentication strictly to a single `"Lanjutkan dengan Google"` button with zero extra form clutter.
- **Do** enforce `tabular-nums` on every price, countdown, quota counter, and admin revenue figure.
- **Do** display an honest, non-intrusive simulation banner on the MVP checkout screen so test users know no real payment is charged.

### Don't:
- **Don't** retain any of the placeholder lime-green or dark forest-green hex colors (`#c9f36a`, `#173c2e`, `#8bbd28`) from the `.reference/ruangai-homepage-v7.html` prototype.
- **Don't** place white body text directly over Cerulean Sky (`#7BBEDE`) or use Cool Stone (`#B3B3B3`) for readable paragraphs or table data.
- **Don't** use dark-mode neon gradients, glowing blobs, or generic futuristic AI stock visuals that break the Sunlit Studio Classroom personality.
- **Don't** introduce email/password inputs, manual sign-up tabs, or legacy Beasiswa/Scholarship navigation items.
- **Don't** apply heavy drop shadows or excessive decorative illustrations inside the Participant or Admin dashboards; keep Operate Mode calm, scannable, and data-first.
