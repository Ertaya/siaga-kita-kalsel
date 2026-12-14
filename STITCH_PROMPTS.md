# Google Stitch Prompt Pack — SIAGA KITA (Kalimantan Selatan)

Gunakan file ini bersama **`DESIGN.md`** dan 4 gambar referensi bersih di folder `stitch-references/` pada **Google Stitch (`https://stitch.withgoogle.com`)**.

---

## Cara Pakai Cepat di Google Stitch (Web UI)

1. Buka **[https://stitch.withgoogle.com](https://stitch.withgoogle.com)** dan buat project baru bernama **`Siaga Kita - Kalimantan Selatan`**.
2. Buka **Settings → Design System → Import `DESIGN.md`**, lalu pilih file **`DESIGN.md`** di folder ini agar seluruh palet warna (`#C81E25`, `#163C60`, `#F7F6F1`), tipografi (`Plus Jakarta Sans`), radius, dan aturan komponen otomatis terkunci.
3. Untuk setiap layar di bawah ini:
   - Pilih mode **Web / Desktop (1440px)** (atau **Redesign / Image Reference** untuk Screen 1–4).
   - **Unggah gambar referensi** yang tercantum di tiap layar dari folder `stitch-references/`.
   - **Salin-tempel prompt** yang tersedia agar Google Stitch menghasilkan desain rapi dengan seluruh teks Bahasa Indonesia yang benar (tanpa typo AI).
4. (Opsional — Otomatis via API/SDK): Jalankan `node scripts/push-to-stitch.mjs` dengan `STITCH_API_KEY` untuk langsung membuat project dan men-generate seluruh layar ke akun Google Stitch Anda.

---

## Screen 1 — Beranda & Peta Rawan Bencana (`index.php`)
- **Gambar Referensi untuk Upload ke Stitch:** `stitch-references/01-beranda-peta.png`
- **Prompt Siap Pakai (Copy-Paste ke Google Stitch):**

```text
Design the desktop web landing page for "SIAGA KITA", an official disaster monitoring and rapid emergency reporting platform for Kalimantan Selatan (South Kalimantan), Indonesia, strictly following our imported DESIGN.md and matching the attached layout reference. Fix all garbled mockup text into clean, accurate Bahasa Indonesia.

TOP NAVBAR (sticky white #FFFFFF, 72px height, 1px #E2E6EC bottom border):
- Left: Red emergency siren/beacon icon with navy base + bold uppercase wordmark "SIAGA KITA".
- Center horizontal links: "Peta Bencana" (active), "Kirim Laporan", "Berita Utama", "Kontak Darurat", "Statistik".
- Right: Outlined rounded button "Login Admin".

HERO SECTION (2-column asymmetric split on crisp white background, generous whitespace):
- Left column (45%):
  - Bold headline (Plus Jakarta Sans 800, 44px): "Siaga Kita:" in emergency crimson (#C81E25) followed by " Bersama Menghadapi Bencana di Kalimantan Selatan" in near-black (#111827).
  - Subtitle: "Pantau peta bencana real-time, dapatkan rute aman, dan laporkan kejadian di sekitar Anda untuk respon cepat dari BPBD."
  - Two side-by-side dual-tier CTA button cards:
    1) Primary red button (#C81E25, white camera icon + "Kirim Laporan Bencana") seated directly over a soft blush footer strip (#FDE2E0) reading "Kirim laporan cepat + foto".
    2) Secondary deep navy button (#163C60, subtle 1.5px warm gold rim #C99A49, amber map icon + "Lihat Peta Rawan Bencana") seated directly over a cool slate footer strip (#E9EEF4) reading "BPBD & Masyarakat Kalsel".
- Right column (55%):
  - Large rounded-2xl interactive disaster map card showing South Kalimantan (Banjarmasin, Banjarbaru, Martapura, Barito Kuala, Tanah Laut, Kotabaru).
  - Circular disaster marker icons (flood, wildfire, warning triangle, green checkmark) with crisp pill callouts: "Kebakaran Hutan" (navy), "Diverifikasi" (navy), "Ditindaklanjuti" (orange #D97706), "Menunggu" (amber/navy), and a highlighted emerald green (#0C7A43) safe route polyline avoiding flooded roads.
  - Right-docked floating white map control bar (+, -, locate, fullscreen, layers).
  - Bottom-right floating white "Legenda" card listing: Red dot "Bencana Aktif (Awas)", Orange dot "Ditindaklanjuti", Green dot "Selesai", and Green line "Rute aman yang menghindari jalan terendam banjir".

FEATURE HIGHLIGHTS ROW (4 horizontal columns with 48px pastel rounded-square icon boxes):
1. Soft red icon box (map pin): "Peta Rawan Bencana & Rute Aman" — "Jalur alternatif saat banjir dan peringatan radius bahaya BPBD."
2. Soft amber icon box (camera): "Pelaporan Masyarakat" — "Form cepat untuk mengunggah bukti foto dan menandai lokasi di peta."
3. Soft blush icon box (phone): "Kontak Darurat Cepat" — "Tombol langsung ke BPBD, SAR, dan tim penyelamat 24 jam."
4. Soft slate icon box (bar chart): "Statistik Bencana" — "Grafik per kabupaten/kota dan progres penanggulangan bencana."

BOTTOM SPLIT SECTION (2 columns):
- Left (58%): Section title "Informasi & Berita Terkini", showing a horizontal news card with a rounded photo thumbnail on the left, badge "BMKG & BPBD Kalsel", headline "BPBD & Masyarakat Kalimantan Selatan Siaga Menghadapi Potensi Banjir & Karhutla", source metadata, and a "Lihat semua berita →" link.
- Right (42%): Soft cool-gray (#EEF1F6) rounded-2xl KPI summary card displaying 3 clean horizontal columns with bold tabular numerals: "297" ("Laporan Terverifikasi"), "24" ("Dalam Penanganan"), "56" ("Selesai").

Clean civic style, ultra-readable, zero overlapping text, no garbled typography.
```

---

## Screen 2 — Form Pelaporan Bencana 3-Langkah (`lapor.php`)
- **Gambar Referensi untuk Upload ke Stitch:** `stitch-references/04-form-pelaporan.png`
- **Prompt Siap Pakai (Copy-Paste ke Google Stitch):**

```text
Design the "Form Pelaporan Bencana" desktop web page for "SIAGA KITA" following DESIGN.md and the attached reference image, on a warm off-white canvas (#F7F6F1) with the consistent white top navbar ("Kirim Laporan" active).

CENTERED CONTAINER (max-width 740px):
- Page Heading: "Form Pelaporan Bencana" (32px bold #111827).
- Main White Card (rounded-2xl, subtle border #E2E6EC, soft elevation):
  - Top edge integrated 3-segment progress bar: first third filled in emergency crimson (#C81E25), remaining two-thirds in light gray (#E5E7EB).
  - Step title: "1/3: Lokasi & Jenis Kejadian" with subtle step pills ("1. Lokasi", "2. Bukti Foto", "3. Data Pelapor").
  - Interactive embedded map of South Kalimantan (rounded-xl, 220px tall) featuring a centered dark navy tooltip badge "Pinpoint Lokasi", bottom-left white button "📍 Gunakan Lokasi Saya", and right-docked "+" / "-" zoom buttons.
  - Form grid:
    - "Jenis Bencana" dropdown showing "Banjir, Banjir Rob, Karhutla, Tanah Longsor, Puting Beliung, Abrasi".
    - Two-column row: "Kabupaten/Kota" dropdown (13 Kabupaten/Kota Kalsel, e.g. "Banjarmasin") and "Alamat / Patokan Lokasi" text input.
    - "Deskripsi Kejadian" multiline textarea with placeholder "Jelaskan kondisi terkini, tinggi air, akses jalan, atau kebutuhan mendesak...".
    - Dashed-border upload dropzone card (rounded-xl, icon + bold label "Unggah Bukti Foto/Video" + helper text "Format JPG, PNG, WEBP, atau MP4 • Maksimal 8 MB").
  - Full-width primary action button in Civic Navy (#163C60, rounded-xl, height 48px, white bold text): "Lanjut Ke Bukti".

TIPS CALLOUT BOX (directly below the form card, soft cool-gray surface #EEF1F6, rounded-2xl, padding 20px):
- Heading: "Tips Laporan Efektif"
- Clean bullet list in natural Bahasa Indonesia:
  - "Tandai titik lokasi seakurat mungkin di peta atau gunakan tombol Lokasi Saya."
  - "Unggah foto atau video singkat yang memperlihatkan kondisi lapangan dengan jelas."
  - "Sertakan patokan jalan, estimasi dampak, dan nomor HP aktif agar tim BPBD dapat menghubungi Anda."
```

---

## Screen 3 — Kontak Darurat & Tombol Panik (`kontak.php`)
- **Gambar Referensi untuk Upload ke Stitch:** `stitch-references/02-kontak-darurat.png`
- **Prompt Siap Pakai (Copy-Paste ke Google Stitch):**

```text
Design the "Kontak Darurat & Penyelamat" desktop web page for "SIAGA KITA" following DESIGN.md and matching the attached reference layout, on a warm off-white canvas (#F7F6F1) with the consistent white top navbar ("Kontak Darurat" active).

MAIN CONTAINER (max-width 1120px):
- Page Heading: "Kontak Darurat & Penyelamat" (32px bold #111827) with concise subtitle "Hubungi posko darurat Kalimantan Selatan dan layanan penyelamatan 24 jam secara langsung."
- Priority 2x2 Card Grid (24px gap):
  - Card 1 (White, rounded-2xl, subtle border & shadow): Agency title "BPBD Prov. Kalsel", thin horizontal divider, soft blush circle (#FDE2E0) with crimson phone icon on left + bold clickable number "(0511) 4777-112" and small "24 Jam" badge.
  - Card 2 (White, rounded-2xl): Agency title "SAR Banjarmasin (Basarnas)", divider, blush circle phone icon + bold number "(0511) 4707-115".
  - Card 3 (White, rounded-2xl): Agency title "Dinas Kesehatan Prov. Kalsel", divider, blush circle phone icon + bold number "(0511) 3355-118".
  - Card 4 (Special Emergency Panic Card — soft rose tint #FEF0EF, 1.5px border #F2B5B8, rounded-2xl): Centered bold heading "Tombol Panik", prominent wide pill-shaped glowing crimson button (#C81E25 with subtle concentric alert wave accents on left/right edges) labeled "Tombol Panik", and tiny helper caption "Panggil Darurat 112 & bagikan koordinat GPS".
- Secondary Section below ("Nomor Darurat Nasional & Layanan Cepat"):
  - Clean white card table/grid listing 6 verified emergency numbers from database: Darurat Terpadu (112), BNPB (117), Basarnas (115), Ambulans (118), Pemadam Kebakaran (113), Polisi (110), each with a compact crimson "Hubungi" phone pill button.
```

---

## Screen 4 — Statistik Bencana Kalimantan Selatan (`statistik.php`)
- **Gambar Referensi untuk Upload ke Stitch:** `stitch-references/03-statistik-bencana.png`
- **Prompt Siap Pakai (Copy-Paste ke Google Stitch):**

```text
Design the "Statistik Bencana Kalimantan Selatan" desktop web dashboard page for "SIAGA KITA" following DESIGN.md and matching the attached reference image, on a warm off-white canvas (#F7F6F1) with the consistent white top navbar ("Statistik" active). Fix all corrupted mockup labels into clean Bahasa Indonesia.

MAIN CONTAINER (max-width 1200px):
- Header row: Page title "Statistik Bencana Kalimantan Selatan" on the left; subtle filter pill "12 Bulan Terakhir" on the right.
- Top Row (2 equal-width white rounded-2xl cards, 24px gap):
  - Left Card: Title "Laporan Berdasarkan Kabupaten/Kota" with a clean vertical bar chart in solid Civic Navy (#163C60), subtle horizontal gridlines, showing Banjarmasin, Banjar, Banjarbaru, Barito Kuala, Tanah Laut, Hulu Sungai Tengah, Tabalong, Kotabaru.
  - Right Card: Title "Laporan Berdasarkan Jenis Bencana" with a crisp pie chart using Civic Navy (#163C60 for Banjir), Crimson (#C81E25 for Karhutla), Emerald Green (#0C7A43 for Tanah Longsor), and Amber (#D97706 for Puting Beliung / Banjir Rob), accompanied by a clean inline legend.
- Bottom Row (2-column asymmetric split: 62% left, 38% right):
  - Left Card (White, rounded-2xl): Title "Data Bulanan", clean data table with soft gray header row (#EEF1F6) and columns "Bulan", "Total Laporan", "Selesai", "Dalam Proses". Realistic rows: Januari, Februari, Maret, April, Mei, Juni with tabular-aligned numbers and emerald green accents on "Selesai" figures.
  - Right Column (vertical stack of 2 soft cool-gray #EEF1F6 rounded-2xl KPI summary cards):
    - Top KPI Card: 3 bold metric columns — "297" (Total Laporan), "24" (Dalam Penanganan), "56" (Selesai).
    - Bottom KPI Card: 3 bold metric columns — "12" (Bencana Aktif), "18" (Menunggu Verifikasi), "13" (Kab/Kota Terpantau).
```

---

## Screen 5 — Informasi & Berita Terkini + Gempa BMKG (`berita.php`)
- **Prompt Siap Pakai (Copy-Paste ke Google Stitch):**

```text
Design the "Informasi & Berita Terkini" desktop page for "SIAGA KITA" following our imported DESIGN.md on a warm off-white canvas (#F7F6F1) with the consistent white SIAGA KITA navbar ("Berita Utama" active).

- Page Header: "Informasi & Berita Terkini" + subtitle "Pantauan gempa BMKG Kalimantan dan berita kebencanaan Kalimantan Selatan terkini."
- Top Alert Card (White, rounded-2xl, left 4px accent bar in #C81E25):
  - Header with BMKG seismic icon: "Gempa Terkini (BMKG) – Wilayah Kalimantan" + live timestamp pill.
  - Clean compact table with columns: "Waktu", "Magnitudo" (color-coded pill badge), "Wilayah", "Kedalaman".
- Category Filter Chips: "Semua" (navy active), "Banjir", "Karhutla", "Tanah Longsor", "Puting Beliung".
- Main News Grid (2-column grid of white rounded-2xl cards):
  - Each card includes source badge (e.g., "Antara Kalsel", "Banjarmasin Post"), publication timestamp, bold Bahasa Indonesia headline, 2-line summary, and "Baca selengkapnya ↗" link in Civic Navy (#163C60).
```

---

## Screen 6 — Login & Portal Admin BPBD (`admin/login.php` & `admin/index.php`)
- **Prompt Siap Pakai (Copy-Paste ke Google Stitch):**

```text
Design two harmonized admin screens for "SIAGA KITA · Admin BPBD" strictly following DESIGN.md:

1) ADMIN LOGIN SCREEN:
- Warm off-white background (#F7F6F1), centered white rounded-2xl card (420px wide) with soft shadow.
- Top: SIAGA KITA siren emblem + "Portal Admin BPBD" subtitle.
- Inputs: "Username" and "Password" with clear labels and focus states.
- Full-width Civic Navy (#163C60) button "Masuk ke Dashboard" and subtle back link "← Kembali ke Peta Publik".

2) ADMIN DASHBOARD SCREEN:
- Top white admin header with "SIAGA KITA · Admin" badge and horizontal nav: "Dashboard" (active), "Data Bencana", "Simbol & Jenis", "Verifikasi Laporan", "Statistik", and red-tinted "Keluar" button.
- 4 KPI summary cards in a single row: "Bencana Aktif" (crimson indicator), "Laporan Menunggu" (amber indicator), "Ditindaklanjuti" (navy indicator), "Selesai" (emerald green indicator).
- "Laporan Masyarakat Terbaru" table card with filter chips (Semua, Menunggu, Diverifikasi, Ditindaklanjuti, Selesai), columns Waktu, Pelapor, Jenis Bencana, Kabupaten/Kota, Status pill badge, and "Kelola" navy action button.
```
