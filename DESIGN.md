---
name: Siaga Kita - Kalimantan Selatan Disaster Response UI
version: "1.0.0"
colors:
  primary: "#C81E25"
  primary-hover: "#A8161C"
  primary-soft: "#FDE2E0"
  primary-surface: "#FEF0EF"
  secondary: "#163C60"
  secondary-hover: "#102D49"
  secondary-soft: "#E9EEF4"
  accent-gold: "#C99A49"
  background: "#F7F6F1"
  surface: "#FFFFFF"
  surface-muted: "#EEF1F6"
  text-primary: "#111827"
  text-secondary: "#4B5563"
  border: "#E2E6EC"
  status-awas: "#C81E25"
  status-siaga: "#D97706"
  status-waspada: "#B45309"
  status-selesai: "#0C7A43"
  status-diverifikasi: "#163C60"
typography:
  display:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "2.75rem"
    fontWeight: "800"
    lineHeight: "1.15"
  h1:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "2rem"
    fontWeight: "800"
    lineHeight: "1.2"
  h2:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "1.375rem"
    fontWeight: "700"
    lineHeight: "1.3"
  h3:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "1.0625rem"
    fontWeight: "700"
    lineHeight: "1.35"
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "1rem"
    fontWeight: "400"
    lineHeight: "1.6"
  body-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "0.875rem"
    fontWeight: "400"
    lineHeight: "1.5"
  label:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "0.8125rem"
    fontWeight: "600"
    lineHeight: "1.2"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
---

## Overview

**Siaga Kita** is an official civic disaster-monitoring, safe-routing, and rapid public reporting web platform for **Kalimantan Selatan (South Kalimantan), Indonesia**, built in partnership with BPBD & rescue agencies.

The visual identity balances **urgent emergency clarity** with **calm civic trustworthiness**:
- Clean warm off-white and crisp white surfaces keep dense map telemetry, forms, and statistics immediately readable during high-stress emergencies.
- **Emergency Crimson** (`#C81E25`) is reserved exclusively for high-priority emergency actions ("Kirim Laporan Bencana", "Tombol Panik", active danger alerts, and brand headline highlight).
- **Civic Navy** (`#163C60`) anchors navigation intelligence, interactive maps, data charts, verification badges, and form progression actions.
- All UI copy is written in clear, natural **Bahasa Indonesia**.

## Colors

The color system enforces high WCAG AA/AAA readability across daylight mobile screens and desktop monitoring rooms:

- **Primary / Emergency Crimson (`#C81E25`)**: Main emergency CTA buttons, hero brand prefix ("Siaga Kita:"), step progress bar active fill, panic trigger, and Awas/critical disaster markers.
- **Primary Soft (`#FDE2E0`) & Surface (`#FEF0EF`)**: Blush sub-card footer beneath the red CTA button, emergency phone icon badges, and the dedicated Tombol Panik container card.
- **Secondary / Civic Navy (`#163C60`)**: Secondary hero CTA ("Lihat Peta Rawan Bencana") with subtle warm gold rim (`#C99A49`), map pinpoint tooltips, verified status pills, primary form step buttons ("Lanjut Ke Bukti"), and primary chart bars.
- **Secondary Soft (`#E9EEF4`) & Surface Muted (`#EEF1F6`)**: Cool slate sub-card under the navy CTA, KPI summary banners (`297 Laporan Terverifikasi | 24 Dalam Penanganan | 56 Selesai`), Tips Laporan Efektif box, and table headers.
- **Canvas & Surfaces**: Pure white (`#FFFFFF`) for the top navigation bar, hero band, and elevated content cards; warm alabaster off-white (`#F7F6F1`) for secondary page backgrounds (Kontak Darurat, Statistik, Form Pelaporan, Berita, Admin).
- **Text Hierarchy**: Near-black charcoal (`#111827`) for headings and KPI numbers; neutral slate (`#4B5563`) for descriptions, timestamps, and metadata.
- **Semantic Map & Workflow Status Colors**:
  - `Awas / Bencana Aktif`: `#C81E25` (Crimson)
  - `Siaga / Ditindaklanjuti`: `#D97706` (Amber Orange)
  - `Waspada / Menunggu`: `#B45309` (Warm Ochre/Gold)
  - `Diverifikasi`: `#163C60` (Civic Navy)
  - `Selesai / Rute Aman`: `#0C7A43` (Emerald Green — also used for flood-avoiding safe routes on the map)

## Typography

Use **Plus Jakarta Sans** across the entire application (with `Inter, system-ui, sans-serif` fallback) for crisp Indonesian diacritic clarity, modern civic authority, and clear numeric alignment (`font-variant-numeric: tabular-nums` on statistics and phone numbers):

- **Display / Hero H1 (`2.75rem`, weight `800`, tight tracking `-0.025em`)**: Two-tone treatment where "Siaga Kita:" renders in Emergency Crimson (`#C81E25`) and the remaining headline renders in `#111827`.
- **Page Titles H1 (`2rem`, weight `800`)**: Left-aligned bold section headers (`Kontak Darurat & Penyelamat`, `Form Pelaporan Bencana`, `Statistik Bencana Kalimantan Selatan`).
- **Card Titles H2/H3 (`1.0625rem`–`1.375rem`, weight `700`)**: Clear contrast against pure white cards, separated from content by subtle dividers where helpful (e.g., emergency contact cards).
- **KPI Numerals (`2rem`–`2.25rem`, weight `800`, tabular-nums)**: Centered bold numbers stacked above concise `0.8125rem` slate captions.
- **Body Copy (`0.9375rem`–`1rem`, weight `400`, line-height `1.6`)**: Comfortable readability for disaster descriptions, news excerpts, and reporting instructions.

## Layout

- **Container Width**: Max width `1240px` centered with `24px` desktop horizontal padding (`16px` mobile). Form-focused pages (`lapor.php`) use a focused `760px` single-column container.
- **Top Navigation Bar**: Sticky `72px` height white bar with `1px solid #E2E6EC` bottom hairline. Left: Red siren emblem + bold uppercase `SIAGA KITA`. Center: horizontal navigation links (`Peta Bencana`, `Kirim Laporan`, `Berita Utama`, `Kontak Darurat`, `Statistik`). Right: outlined `Login Admin` button (`rounded: sm`).
- **Hero Split (Home)**: 2-column grid (`5fr 7fr` on desktop, stacked on mobile) pairing headline + dual stacked CTA button-cards on the left with the rounded interactive Kalimantan Selatan disaster & safe-route map on the right.
- **Feature Highlights Strip**: 4 equal horizontal feature columns (`repeat(4, 1fr)` on desktop, `2x2` tablet, `1` mobile) with `48px` pastel-tinted rounded-square icon containers to the left of text.
- **Bottom Split (Home)**: 2-column asymmetric split (`7fr 5fr`) pairing "Informasi & Berita Terkini" cards on the left with the 3-metric KPI summary card on the right.
- **Subpage Grids**:
  - **Kontak Darurat**: 2×2 prominent emergency contact grid (with the bottom-right slot dedicated to the blush Tombol Panik card), followed by the full verified national/regional hotline directory.
  - **Statistik**: Top 2-column equal chart cards (Kabupaten/Kota bar chart + Jenis Bencana pie chart), bottom asymmetric split (Data Bulanan table left + stacked KPI summary cards right).
  - **Form Pelaporan**: Single-column elevated wizard card with top red progress bar (`1/3` → `2/3` → `3/3`), interactive map picker, fields, upload dropzone, and full-width navy action button, followed by the soft-gray `Tips Laporan Efektif` card.

## Elevation & Depth

Use subtle, disciplined depth suitable for civic and emergency dashboards:
- **Level 0 (Flat Canvas)**: `#F7F6F1` page backdrop and `#EEF1F6` muted callout/KPI containers rely purely on surface contrast with no drop shadow.
- **Level 1 (Cards & Panels)**: Pure white `#FFFFFF` with `1px solid #E2E6EC` border and a whisper-soft shadow (`0 4px 16px rgba(17, 24, 39, 0.05)`).
- **Level 2 (Map Controls, Legends & Floating Pins)**: `0 8px 24px rgba(17, 24, 39, 0.12)` so floating map legends, `+`/`-` zoom toolbars, and `Pinpoint Lokasi` tooltips sit crisply above map tiles.
- **Level 3 (Emergency Panic CTA & Modals)**: Subtle crimson glow (`0 8px 24px rgba(200, 30, 37, 0.30)`) on the Tombol Panik pill button to draw instant attention in emergencies.

## Shapes

- **Cards & Map Containers**: Generous `16px` (`rounded.lg`) corners.
- **Dual Hero CTA Containers**: Outer wrapper `16px` (`rounded.lg`) combining an upper solid button (`12px` radius) seamlessly stacked over a tinted footer caption strip.
- **Buttons, Inputs & Selects**: `10px`–`12px` (`rounded.md`) corners for friendly, modern touch targets (`min-height: 44px`).
- **Feature Icon Badges**: `12px` rounded squares (`48px × 48px`) with soft pastel fills (`#FDE2E0`, `#FEF0DC`, `#E8EFF7`).
- **Emergency Contact Phone Icons**: Full circles (`44px × 44px`, `#FDE2E0` fill, `#C81E25` icon).
- **Status Pills & Tombol Panik**: Pill shape (`9999px`) for map status badges (`Menunggu`, `Diverifikasi`, `Ditindaklanjuti`, `Selesai`) and the radiant red `Tombol Panik` button.

## Components

- **Brand Logo**: Custom SVG emergency beacon/siren (crimson dome, radiating alert lines, deep navy base) paired with bold uppercase `SIAGA KITA`.
- **Dual-Tier Hero CTA Card**:
  - *Primary*: Solid `#C81E25` button (`Kirim Laporan Bencana` with camera icon) seated above a `#FDE2E0` tinted caption strip (`Kirim laporan cepat + bukti foto`).
  - *Secondary*: Solid `#163C60` button with `1.5px solid #C99A49` gold rim (`Lihat Peta Rawan Bencana` with amber map icon) seated above an `#E9EEF4` slate caption strip (`BPBD & Masyarakat Kalsel`).
- **Interactive Disaster Map Card**: Leaflet/OpenStreetMap canvas centered on Kalimantan Selatan (`-3.0, 115.5`), color-coded disaster circles (`waspada`/`siaga`/`awas`), icon pins with status pill callouts, green safe-route polyline avoiding flood zones, right-docked vertical map toolbar (`+`, `−`, GPS locate, fullscreen, layer toggle), and a compact white `Legenda` card docked bottom-right.
- **Multi-Step Report Wizard Card**: White card with a `4px` top progress track (`#C81E25` active fill across steps `1/3`, `2/3`, `3/3`), interactive pinpoint map with dark navy `Pinpoint Lokasi` tag, clean outlined inputs (`#D1D5DB` border, `#163C60` focus ring), dashed-border photo/video upload dropzone (`Unggah Bukti Foto/Video`), and full-width `#163C60` action button.
- **Emergency Contact Card**: White card with agency name, thin horizontal divider (`#F1F5F9`), circular blush phone icon, and bold clickable `tel:` number.
- **Panic Button Card**: Soft blush container (`#FEF0EF`) with `1px solid #F2B5B8` border, bold `Tombol Panik` title, and a vibrant pill-shaped crimson trigger with subtle radiating pulse arcs that launches an emergency GPS + one-tap `112` confirmation modal.
- **KPI Summary Strip**: Cool muted surface (`#EEF1F6`, `rounded.lg`) presenting 3 horizontal metrics separated by airy spacing (`Laporan Terverifikasi`, `Dalam Penanganan`, `Selesai`).
- **Data Visualizations**: Chart.js bar charts in solid `#163C60` with subtle dashed horizontal gridlines; pie/doughnut charts using `#163C60`, `#C81E25`, `#0C7A43`, `#D97706`, `#0284C7`, and `#64748B`.

## Do's and Don'ts

- **Do** preserve the crisp two-color civic hierarchy: Crimson (`#C81E25`) strictly for emergency reporting/alerts/panic and Civic Navy (`#163C60`) for navigation, maps, verification, and analytics.
- **Do** write all headings, labels, chart axes, table headers, and helper copy in accurate, natural **Bahasa Indonesia** (e.g., `Januari`, `Februari`, `Bulan`, `Tips Laporan Efektif`) with zero garbled placeholder text.
- **Do** keep interactive map controls, emergency phone buttons, and form fields at least `44px` tall for reliable touch operation during stressful emergency situations.
- **Do** maintain strong text contrast (≥ 4.5:1) on all buttons, status badges, and table rows.
- **Don't** use dark-mode neon gradients, heavy glassmorphism blurs, or decorative clutter that reduces legibility outdoors or on low-end mobile devices.
- **Don't** overuse bright red backgrounds on non-emergency cards or neutral tables—keep cards pure white on `#F7F6F1` canvas so actual warnings stand out immediately.
- **Don't** hide the `Login Admin` link or bury the `Kirim Laporan Bencana` CTA below the fold.
