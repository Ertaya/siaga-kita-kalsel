#!/usr/bin/env node
/**
 * Otomatisasi Push Project "SIAGA KITA" ke Google Stitch via @google/stitch-sdk.
 *
 * Cara pakai:
 *   $env:STITCH_API_KEY="YOUR_KEY"
 *   node scripts/push-to-stitch.mjs                # buat project baru + DS + 6 screens
 *   node scripts/push-to-stitch.mjs <projectId> <designSystemAsset>  # pakai project & DS existing
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { StitchToolClient } from "@google/stitch-sdk";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const apiKey = process.env.STITCH_API_KEY;
if (!apiKey) {
  console.error("[ERROR] Environment variable STITCH_API_KEY belum diset.");
  process.exit(1);
}

const designMd = fs.readFileSync(path.join(rootDir, "DESIGN.md"), "utf-8");

const SCREENS = [
  {
    slug: "01-beranda-peta-bencana",
    title: "Beranda & Peta Rawan Bencana",
    prompt: `Design the desktop web landing page (1440px) for "SIAGA KITA", an official disaster monitoring, safe routing, and rapid reporting platform for Kalimantan Selatan (South Kalimantan), Indonesia. All text must be clean, natural Bahasa Indonesia with zero typos.

TOP NAVBAR (sticky white #FFFFFF, 72px height, 1px #E2E6EC bottom border):
- Left: Red emergency siren/beacon icon with dark navy base + bold uppercase wordmark "SIAGA KITA".
- Center navigation links: "Peta Bencana" (active red underline), "Kirim Laporan", "Berita Utama", "Kontak Darurat", "Statistik".
- Right: Outlined rounded button "Login Admin".

HERO SECTION (2-column asymmetric split on pure white background, generous whitespace):
- Left column (45%):
  - Bold headline (Plus Jakarta Sans 800, 44px): "Siaga Kita:" in emergency crimson (#C81E25) followed by " Bersama Menghadapi Bencana di Kalimantan Selatan" in near-black (#111827).
  - Subtitle: "Pantau peta bencana real-time, dapatkan rute aman, dan laporkan kejadian di sekitar Anda untuk respon cepat dari BPBD."
  - Two side-by-side dual-tier CTA button cards:
    1) Primary crimson button (#C81E25, white camera icon + "Kirim Laporan Bencana") seated directly above a soft blush caption strip (#FDE2E0) reading "Kirim laporan cepat & bukti foto".
    2) Secondary deep navy button (#163C60, 1.5px warm gold rim #C99A49, amber map icon + "Lihat Peta Rawan Bencana") seated directly above a cool slate caption strip (#E9EEF4) reading "BPBD & Masyarakat Kalsel".
- Right column (55%):
  - Large rounded-2xl interactive disaster map card showing South Kalimantan (Banjarmasin, Banjarbaru, Martapura, Barito Kuala, Tanah Laut, Kotabaru).
  - Circular disaster icons (flood, wildfire, warning triangle, green checkmark) paired with crisp pill badges: "Kebakaran Hutan" (navy), "Diverifikasi" (navy), "Ditindaklanjuti" (orange #D97706), "Menunggu" (amber), "Selesai" (green), plus a highlighted emerald green (#0C7A43) safe route line avoiding flooded roads.
  - Right-docked floating white map control toolbar (+, -, locate, route toggle, fullscreen).
  - Bottom-right floating white "Legenda" card listing: Red dot "Bencana aktif (Awas)", Orange dot "Ditindaklanjuti", Green dot "Selesai", Green line "Rute aman yang menghindari jalan terendam banjir".

FEATURE HIGHLIGHTS STRIP (4 horizontal columns with 48px pastel rounded-square icon badges):
1. Soft red icon box (map pin): "Peta Rawan Bencana & Rute Aman" — "Jalur alternatif saat banjir serta peringatan radius bahaya BPBD."
2. Soft amber icon box (camera): "Pelaporan Masyarakat" — "Form cepat untuk mengunggah bukti foto dan menandai lokasi di peta."
3. Soft blush icon box (phone): "Kontak Darurat Cepat" — "Tombol langsung ke BPBD, SAR, dan tim penyelamat 24 jam."
4. Soft slate icon box (bar chart): "Statistik Bencana" — "Grafik per kabupaten/kota serta progres penanggulangan bencana."

BOTTOM SPLIT SECTION (2 equal-height aligned columns):
- Left (58%): Header "Informasi & Berita Terkini" + "Lihat semua berita →". Horizontal news card with rounded thumbnail photo on the left, headline "BPBD & Masyarakat Kalimantan Selatan Siagakan Posko Banjir dan Rute Evakuasi Aman", date & source metadata.
- Right (42%): Header "Ringkasan Laporan" + "Detail grafik →". Soft cool-gray (#EEF1F6) rounded-2xl KPI card showing 3 centered bold tabular metrics: "297" ("Laporan Terverifikasi"), "24" ("Dalam Penanganan"), "56" ("Selesai").`,
  },
  {
    slug: "02-form-pelaporan-bencana",
    title: "Form Pelaporan Bencana",
    prompt: `Design the desktop web page (1440px) "Form Pelaporan Bencana" for "SIAGA KITA" on a warm off-white canvas (#F7F6F1) with the consistent white SIAGA KITA navbar ("Kirim Laporan" active red underline, right "Login Admin" outlined button). All text in clean, natural Bahasa Indonesia.

CENTERED CONTAINER (max-width 740px):
- Page Heading: "Form Pelaporan Bencana" (32px bold #111827).
- Main Elevated White Card (rounded-2xl, 1px #E2E6EC border):
  - Integrated 3-segment top progress bar along the card's top border: first third filled in emergency crimson (#C81E25), remaining two-thirds in light gray (#E5E7EB).
  - Step header row: Bold title "1/3: Lokasi" on left, compact step pills ("1. Lokasi" active red tint, "2. Bukti", "3. Pelapor") on right.
  - Interactive embedded map of South Kalimantan (rounded-xl, 230px tall) with centered dark navy tooltip badge "Pinpoint Lokasi", bottom-left white GPS button "Lokasi Saya", and right-side "+" / "-" zoom buttons.
  - Form inputs with crisp borders:
    - "Jenis Bencana" select dropdown showing "Banjir, Kebakaran Hutan, Tanah Longsor".
    - 2-column row: "Kabupaten/Kota" select dropdown ("Banjarmasin") and "Alamat / Patokan Lokasi" text input.
    - "Deskripsi Kejadian" multiline textarea with clear Indonesian placeholder.
    - Dashed-border upload dropzone card (rounded-xl, upload icon + bold "Unggah Bukti Foto/Video" + subtle helper "JPG, PNG, WEBP, atau MP4 • Maksimal 8 MB").
  - Full-width Civic Navy (#163C60) primary button (rounded-xl, height 48px, bold white text): "Lanjut Ke Bukti".

TIPS CALLOUT BOX (directly below card, soft cool-gray #EEF1F6, rounded-2xl, padding 20px):
- Heading: "Tips Laporan Efektif"
- 3 clean Indonesian bullet points about accurate map pinpointing, clear photo/video evidence, and active phone number for BPBD verification.`,
  },
  {
    slug: "03-kontak-darurat-tombol-panik",
    title: "Kontak Darurat & Penyelamat",
    prompt: `Design the desktop web page (1440px) "Kontak Darurat & Penyelamat" for "SIAGA KITA" on a warm off-white canvas (#F7F6F1) with the consistent white SIAGA KITA navbar ("Kontak Darurat" active red underline, right "Login Admin" outlined button). All text in clean Bahasa Indonesia.

MAIN CONTAINER (max-width 1140px):
- Page Heading: "Kontak Darurat & Penyelamat" (32px bold #111827) with subtitle "Hubungi layanan darurat Kalimantan Selatan dan posko penyelamatan 24 jam secara langsung."
- Priority 2x2 Card Grid (24px gap):
  - Card 1 (Pure white rounded-2xl, subtle shadow): Title "BPBD Prov. Kalsel" with small navy "24 Jam" badge, thin horizontal divider, circular soft-blush phone icon (#FDE2E0 background, #C81E25 phone icon) next to bold phone number "(0511) 4777-112".
  - Card 2 (Pure white rounded-2xl): Title "SAR Banjarmasin" with "Basarnas" badge, divider, blush circle phone icon next to bold "(0511) 4707-115".
  - Card 3 (Pure white rounded-2xl): Title "Dinas Kesehatan" with "Medis" badge, divider, blush circle phone icon next to bold "(0511) 3355-118".
  - Card 4 (Special Emergency Panic Card — soft rose background #FEF0EF, 1.5px crimson-tint border #F2B5B8, rounded-2xl): Centered bold title "Tombol Panik", wide radiant pill-shaped crimson button (#C81E25 with subtle concentric pulse rings/glow) labeled "Tombol Panik", and concise helper text "Panggil Darurat 112 & bagikan koordinat GPS".
- Secondary Card Below ("Nomor Layanan Darurat Nasional & Wilayah"):
  - Clean white rounded-2xl card with table listing: Darurat Terpadu (112), BNPB (117), Basarnas (115), Ambulans (118), Pemadam Kebakaran (113), Polisi (110), each with a compact crimson call pill button.`,
  },
  {
    slug: "04-statistik-bencana-kalsel",
    title: "Statistik Bencana Kalimantan Selatan",
    prompt: `Design the desktop web analytics page (1440px) "Statistik Bencana Kalimantan Selatan" for "SIAGA KITA" on a warm off-white canvas (#F7F6F1) with the consistent white SIAGA KITA navbar ("Statistik" active red underline, right "Login Admin" outlined button). All text and months strictly in clean Bahasa Indonesia.

MAIN CONTAINER (max-width 1200px):
- Header row: Bold page title "Statistik Bencana Kalimantan Selatan" on left, navy soft badge "Periode 12 Bulan Terakhir" on right.
- Top Row (2 equal-height white rounded-2xl cards, flush top & bottom edges, 24px gap):
  - Left Card: Title "Laporan Berdasarkan Kabupaten/Kota" featuring a clean vertical bar chart in solid Civic Navy (#163C60) with subtle horizontal gridlines across Banjarmasin, Banjar, Banjarbaru, Barito Kuala, Tanah Laut, HST, Tabalong, Kotabaru.
  - Right Card: Title "Laporan Berdasarkan Jenis Bencana" featuring a crisp multi-color pie chart (Navy #163C60 Banjir, Crimson #C81E25 Karhutla, Emerald #0C7A43 Tanah Longsor, Amber #D97706 Puting Beliung, Blue #0284C7 Banjir Rob) with an inline right-side legend.
- Bottom Row (2-column asymmetric split: 62% left, 38% right):
  - Left Card (White rounded-2xl): Title "Data Bulanan" with clean table header (#EEF1F6): "Bulan", "Total Laporan", "Selesai", "Dalam Proses". Clean rows for Januari, Februari, Maret, April, Mei, Juni with tabular numbers, emerald green "Selesai" values, and amber "Dalam Proses" values.
  - Right Column (2 stacked soft cool-gray #EEF1F6 rounded-2xl KPI summary cards):
    - Top Card: "297" (Laporan Terverifikasi), "24" (Dalam Penanganan), "56" (Selesai).
    - Bottom Card: "6" (Bencana Aktif, crimson), "14" (Menunggu Verifikasi, amber), "13" (Kab/Kota Terpantau, navy).`,
  },
  {
    slug: "05-berita-utama-bmkg",
    title: "Informasi & Berita Terkini + BMKG",
    prompt: `Design the desktop web page (1440px) "Informasi & Berita Terkini" for "SIAGA KITA" on a warm off-white canvas (#F7F6F1) with the consistent white SIAGA KITA navbar ("Berita Utama" active red underline, right "Login Admin" outlined button). All text in clean Bahasa Indonesia.

MAIN CONTAINER (max-width 1200px):
- Page Heading: "Informasi & Berita Terkini" + subtitle "Pantauan gempa BMKG wilayah Kalimantan dan kronologi berita kebencanaan Kalimantan Selatan."
- Top BMKG Alert Card (White rounded-2xl with 4px left crimson accent border #C81E25):
  - Header: "Gempa Terkini (BMKG) – Wilayah Kalimantan" with red "Live BMKG" pill badge.
  - Clean table with columns "Waktu", "Magnitudo" (amber badge e.g. M 4.1), "Wilayah", "Kedalaman".
- Filter Chips Row: "Semua" (solid navy active), "Banjir", "Karhutla", "Tanah Longsor", "Puting Beliung".
- 2-Column News Grid of crisp white rounded-2xl cards:
  - Each card features a navy category badge, timestamp, bold Bahasa Indonesia disaster headline for South Kalimantan, 2-line excerpt, source label ("BPBD Prov. Kalsel", "BMKG Syamsudin Noor", "Antara Kalsel", "Banjarmasin Post"), and "Baca selengkapnya ↗" link in Civic Navy.`,
  },
  {
    slug: "06-dashboard-admin-bpbd",
    title: "Dashboard Admin BPBD",
    prompt: `Design the desktop web admin dashboard (1440px) "Dashboard Admin BPBD" for "SIAGA KITA" on a warm off-white canvas (#F7F6F1), strictly aligned with our Siaga Kita design system. All text in clean Bahasa Indonesia.

TOP ADMIN NAVBAR (white #FFFFFF, 72px height, 1px #E2E6EC bottom border):
- Left: SIAGA KITA siren emblem + "SIAGA KITA" + soft navy pill badge "Admin BPBD".
- Center nav links: "Dashboard" (active red underline), "Data Bencana", "Simbol & Jenis", "Laporan", "Statistik".
- Right: Outlined button "Peta Publik" and compact crimson button "Keluar".

MAIN CONTAINER (max-width 1200px):
- Header row: "Dashboard Admin BPBD" + subtitle on left; crimson primary button "+ Tambah Titik Bencana" on right.
- 4-Column KPI Cards Row (white rounded-2xl cards with 4px colored top accent bar):
  1. Red top accent: "Bencana Aktif" — "6"
  2. Amber top accent: "Laporan Menunggu" — "14"
  3. Navy top accent: "Ditindaklanjuti" — "24"
  4. Green top accent: "Selesai" — "56"
- Main Table Card (White rounded-2xl):
  - Header "Laporan Masyarakat Terbaru" + status filter chips ("Semua", "Menunggu", "Diverifikasi", "Ditindaklanjuti", "Selesai").
  - Clean table with columns: Waktu, Pelapor (name + phone), Jenis Bencana (with emoji), Kabupaten/Kota, Status pill badge, and compact Civic Navy "Kelola" button.`,
  },
];

async function main() {
  const client = new StitchToolClient({ apiKey });
  let projectId = process.argv[2];
  let designSystemAsset = process.argv[3];

  const outDir = path.join(rootDir, "stitch-output");
  fs.mkdirSync(outDir, { recursive: true });

  if (!projectId) {
    console.log("Membuat project baru di Google Stitch...");
    const proj = await client.callTool("create_project", {
      title: "Siaga Kita - Kalimantan Selatan",
    });
    projectId = (proj.name || "").replace(/^projects\//, "");
    console.log("Project dibuat:", projectId);
  }

  if (!designSystemAsset) {
    console.log("Membuat Design System dari DESIGN.md...");
    const ds = await client.callTool("create_design_system", {
      projectId,
      designSystem: {
        displayName: "Siaga Kita - Kalimantan Selatan",
        theme: {
          colorMode: "LIGHT",
          colorVariant: "FIDELITY",
          headlineFont: "PLUS_JAKARTA_SANS",
          bodyFont: "PLUS_JAKARTA_SANS",
          labelFont: "PLUS_JAKARTA_SANS",
          roundness: "ROUND_TWELVE",
          customColor: "#C81E25",
          overridePrimaryColor: "#C81E25",
          overrideSecondaryColor: "#163C60",
          overrideTertiaryColor: "#0C7A43",
          overrideNeutralColor: "#F7F6F1",
          designMd,
        },
      },
    });
    designSystemAsset = ds.name;
    console.log("Design System dibuat:", designSystemAsset);
  }

  // Generate screens in 2 batches of 3 for speed + stability
  const results = [];
  for (let i = 0; i < SCREENS.length; i += 3) {
    const batch = SCREENS.slice(i, i + 3);
    console.log(`\nBatch ${i / 3 + 1}: generating ${batch.map((s) => s.slug).join(", ")}...`);
    const batchRes = await Promise.all(
      batch.map(async (s) => {
        try {
          const res = await client.callTool("generate_screen_from_text", {
            projectId,
            designSystem: designSystemAsset,
            deviceType: "DESKTOP",
            modelId: "GEMINI_3_8_FLASH",
            prompt: s.prompt,
          });
          fs.writeFileSync(path.join(outDir, `${s.slug}.json`), JSON.stringify(res, null, 2));
          console.log(`[OK] ${s.slug}`);
          return { slug: s.slug, title: s.title, ok: true, res };
        } catch (err) {
          console.error(`[FAIL] ${s.slug}:`, err?.message || err);
          return { slug: s.slug, title: s.title, ok: false, error: String(err?.message || err) };
        }
      })
    );
    results.push(...batchRes);
  }

  // List final screens in project & save manifest
  const screensList = await client.callTool("list_screens", { projectId });
  fs.writeFileSync(
    path.join(outDir, "screens-manifest.json"),
    JSON.stringify({ projectId, designSystemAsset, url: `https://stitch.withgoogle.com/projects/${projectId}`, screensList, results }, null, 2)
  );
  console.log(`\nSELESAI! Project URL: https://stitch.withgoogle.com/projects/${projectId}`);
  console.log("Total screens di Stitch:", (screensList.screens || []).length);
  await client.close?.();
}

main().catch((err) => {
  console.error("Error fatal:", err);
  process.exit(1);
});
