# SIAGA KITA — Continuous Multi-Agent Improvement Loop Log

> **Platform**: SIAGA KITA — Sistem Informasi & Mitigasi Bencana Kalimantan Selatan (13 Kabupaten/Kota)
> **Live App**: `http://127.0.0.1:3000` (dijalankan lewat `npm start` atau `node web/server.mjs`)
> **Versi Saat Ini**: v2.1 Hardened & Accessible (Selesai 2 Siklus Penuh — Status Review: **APPROVED**)

---

## 1. Skills Terpasang (Global & Proyek)

Seluruh 9 skill berikut telah diunduh/dibuat dan dipasang di dua lokasi sekaligus agar aktif secara global maupun portabel di dalam proyek:
- Global: `C:/Users/asus/.gemini/config/skills/`
- Proyek: `C:/Users/asus/.gemini/antigravity/scratch/siaga-kita-stitch/.agents/skills/`

| # | Nama Skill | Sumber | Peran di Loop SIAGA KITA |
|---|---|---|---|
| 1 | `frontend-design` | `anthropics/skills` | Arahan visual non-generik, tipografi editorial, komposisi tegas |
| 2 | `webapp-testing` | `anthropics/skills` | Alur pengujian web & verifikasi UI interaktif |
| 3 | `canvas-design` | `anthropics/skills` | Standar desain grafis poster/ilustrasi datar bergaya cetak |
| 4 | `web-design-guidelines` | `vercel-labs/agent-skills` | Audit aksesibilitas WCAG, fokus keyboard, `prefers-reduced-motion`, touch targets |
| 5 | `design-md` | `google-labs-code/stitch-skills` | Struktur dokumentasi sistem desain `DESIGN.md` |
| 6 | `stitch-loop` | `google-labs-code/stitch-skills` | Pola baton-passing iteratif lintas siklus |
| 7 | `taste-design` | `google-labs-code/stitch-skills` | Standar anti-slop, warna terkalibrasi, hirarki jelas |
| 8 | `enhance-prompt` | `google-labs-code/stitch-skills` | Penguatan prompt desain UI dan komposisi |
| 9 | `siaga-kita-loop` | Custom (dibuat khusus) | SOP 6 agen + aturan ketat **Anti-AI-Slop Graphic Design** |

---

## 2. Tim 6 Agen Spesialis Terdaftar

Seluruh 6 peran agen didaftarkan sebagai subagen khusus yang bekerja secara terstruktur setiap siklus:

| Agen | Tipe Akses | Tanggung Jawab Utama |
|---|---|---|
| `bug-hunter` | Read-only | Audit keamanan server, XSS/CSRF, race condition, bug logika/UI, integritas API |
| `reference-scout` | Read-only (+ Browser Scout) | Menganalisis platform kebencanaan nyata (`mitigasi.com`, `petabencana.id`, BMKG InaTEWS, MAGMA ESDM, Tokyo Bosai, NHK Bosai) untuk pola UX terbaik |
| `product-ideator` | Read-only | Mengubah temuan riset + masalah lokal Kalimantan Selatan menjadi backlog fitur berdampak tinggi (Cycle 1, 2, 3+) |
| `ui-designer` | Write | Mengimplementasikan sistem desain, responsivitas desktop/mobile, dark mode, aksesibilitas, dan komponen peta/dashboard |
| `visual-asset-curator` | Write + Image Gen | Membuat SVG vektor presisi & ilustrasi editorial datar bergaya Risograph/Swiss + verifikasi visual ketat anti-AI-slop |
| `code-ux-reviewer` | Read-only | Gerbang QA kode, keamanan, aksesibilitas WCAG AA, performa, dan estetika sebelum rilis siklus |

---

## 3. Aset Grafis & Audit Anti-AI-Slop

Aturan visual yang diterapkan: **dilarang menghasilkan gambar yang terlihat "AI banget"** (tidak ada 3D plastik, wajah fotorealistik, teks acak, atau efek neon/glow berlebihan). Semua aset menggunakan desain grafis editorial datar (Swiss / Risograph / vektor SVG) dengan palet resmi SIAGA KITA (`#0F2439`, `#DC2626`, `#059669`, `#D97706`, `#F8FAFC`).

| File Aset (`web/public/img/`) | Format & Ukuran | Deskripsi | Hasil Audit Visual |
|---|---|---|---|
| `favicon.svg` | SVG 64×64 | Ikon lencana sirine darurat SIAGA KITA | **PASS** — Vektor tajam |
| `topo-pattern.svg` | SVG 320×320 | Pola garis kontur kartografi seamless untuk tekstur latar halus | **PASS** — Vektor bersih |
| `tas-siaga-diagram.svg` | SVG 640×360 | Infografis datar 7 perlengkapan wajib Tas Siaga 72 Jam (inspirasi *Tokyo Bosai*) | **PASS** — Pill kanan atas diperlebar (`width="166"`) di Cycle 2 sehingga bebas clipping |
| `news-bpbd-kalsel.png` | PNG 1248×832 | Ilustrasi editorial Risograph datar perahu penyelamat sungai Kalsel, jalur aman hijau putus-putus, dan rumah panggung | **PASS** — Desain grafis datar murni, tanpa teks rusak, tanpa kesan AI |
| `edukasi-hero-graphic.png` | PNG 1344×756 | Poster piktogram kesiapsiagaan 5 kolom bergaya Swiss (Banjir, Karhutla, Longsor, Puting Beliung, Tas Siaga) | **PASS** — Garis bersih, palet terkendali, tanpa kesan AI |

---

## 4. Ringkasan Eksekusi Cycle 1

### A. Temuan Referensi yang Diadopsi
1. **`mitigasi.com` (`/edukasi`, `/banjir`)**: Struktur halaman edukasi terpisah berbasis kategori bahaya + panduan langkah-demi-langkah sebelum/saat/sesudah bencana.
2. **`petabencana.id`**: Tampilan laporan warga terverifikasi dengan badge status jelas, filter cepat, dan peta dengan anti-tabrakan label pada zoom rendah.
3. **BMKG InaTEWS / BBWS Kalimantan III**: Strip pemantauan **Tinggi Muka Air (TMA) Sungai Kalsel** (*Sungai Martapura, Barito, Nagara, Tabalong*) dengan status *Normal / Waspada / Siaga / Awas*.
4. **Tokyo Bosai & NHK Bosai**: Daftar cek **Tas Siaga 72 Jam** tersimpan lokal (`localStorage`), fitur cetak buku saku ke poster A4 (`@media print`), serta **Mode Gelap Darurat** untuk situasi pemadaman listrik.

### B. Perbaikan Keamanan & Bug Kritis (`bug-hunter`: 5 P0, 6 P1, 3 P2)
- **Autentikasi Admin**: Hashing SHA-256 + `crypto.timingSafeEqual`, token sesi terkelola aman, tanpa auto-fill kredensial di form login `/admin`.
- **Rate Limiting & Proteksi CSRF**: Sliding-window rate limiter per IP + validasi `Origin` (`checkSameOrigin`) pada endpoint mutasi.
- **Validasi Upload Foto**: Verifikasi *magic bytes* file gambar (JPEG/PNG/WebP), pembatasan ukuran, dan sanitasi nama file.
- **Integritas Database**: Penulisan atomik (`atomicWrite`) dengan backup `.bak` otomatis agar `db.json` tidak korup saat terjadi crash.
- **Kelengkapan Data 13 Kab/Kota Kalsel**: Statistik dan filter mencakup seluruh 13 Kabupaten/Kota Kalimantan Selatan + data TMA 4 sungai utama (`web/data/seed.mjs`).
- **CRUD Admin Lengkap**: Tambah/edit/hapus Posko Evakuasi, Jenis Bencana, dan Edit/Verifikasi Laporan Bencana.
- **Peta Anti-Overlap**: Label pin disembunyikan otomatis pada `zoom < 10` (`.sk-map-compact .sk-pin-pill`) dengan tombol toggle label manual `🏷️`.
- **PWA Offline**: Ditambahkan `web/public/manifest.json` dan `web/public/sw.js` agar halaman inti dan panduan kesiapsiagaan tetap dapat diakses saat sinyal darurat terganggu.

### C. Halaman Baru & Peningkatan UI
- Halaman baru **`/edukasi`** (`web/public/edukasi.html`) dengan 5 tab bahaya khas Kalsel (Banjir Sungai, Karhutla & Kabut Asap, Tanah Longsor, Puting Beliung, Gempa), Checklist Tas Siaga 72 Jam interaktif, infografis vektor, dan tombol cetak poster.
- Pembaruan menyeluruh di 9 halaman lain: `/`, `/live`, `/tv`, `/evakuasi`, `/lapor`, `/kontak`, `/statistik`, `/berita`, `/admin`.
- **Hasil QA Cycle 1**: 10 rute lolos 0 console error & 0 API gagal (termasuk alur end-to-end `/lapor` → kode pelacakan `SK-2026-0305` → login `/admin` → hapus data uji). Ditemukan 3 temuan visual/HTML + daftar perbaikan ketat dari `code-ux-reviewer` untuk dieksekusi di Cycle 2.

---

## 5. Ringkasan Eksekusi Cycle 2 (Polish, Hardening & Aksesibilitas WCAG AA)

### A. Perbaikan Kode & Keamanan
- `web/server.mjs`:
  - Suffix acak `crypto.randomBytes(4)` pada file temporer `atomicWrite`.
  - Header `X-Forwarded-For` hanya dipercaya jika `TRUST_PROXY === "1"`; pembersihan otomatis `RATE_BUCKETS` saat melebihi 2.000 entri.
  - Fallback validasi host `Referer` pada `checkSameOrigin`.
  - Status error eksplisit `413` / `400` di `readJsonBody` serta penjagaan `!res.headersSent`.
- `web/public/sw.js` (v3):
  - Mengecualikan `/admin`, `/api/admin*`, `/uploads/*`, dan request non-GET dari cache.
  - Mengembalikan synthetic `Response` `503` (JSON/teks) saat offline & tidak ada cache agar `respondWith` tidak pernah menerima `undefined`.
- **Proteksi XSS Leaflet Tooltip**: Seluruh panggilan `.bindTooltip()` pada `index.html`, `evakuasi.html`, `live.html`, dan `tv.html` dibungkus `SIAGA.esc(...)`.

### B. Aksesibilitas, Responsivitas & Mode Gelap
- **WCAG AA Dark Mode**: `color-scheme: dark`, override kontras gelap menyeluruh di `app.css`, pembaruan dinamis `<meta name="theme-color">` + event `sk-theme-change` di `common.js`, serta tema Chart.js dinamis di `/statistik`.
- **Navigasi Keyboard & Screen Reader**: Link `.sk-skip-link` ("Lewati ke konten utama"), tepat satu `<main id="main-content">` di semua 10 halaman (duplikat `<main>` di `/admin` diperbaiki), `scroll-margin-top: 84px`, `aria-live="polite"`, `role="tablist"`/`role="tabpanel"`.
- **Preservasi Fokus Keyboard**: Checklist Tas Siaga di `/edukasi` dan daftar laporan di `/live` diperbarui secara *in-place* tanpa menghancurkan fokus `document.activeElement`.
- **Responsivitas Mobile & Peta**:
  - Banner "Buku Saku Siaga Keluarga" di `/edukasi` menggunakan `.sk-edu-banner-grid` sehingga menumpuk rapi 1 kolom di layar `< 1120px` (tidak terjepit di 390px).
  - `tas-siaga-diagram.svg` diperbaiki agar badge `"7 PERLENGKAPAN WAJIB"` bebas terpotong.
  - `invalidateSize()` otomatis saat modal/tab peta pertama kali dibuka di `/evakuasi` dan `/admin`.
  - Target sentuh mobile `44px`, chip `40px`, `touch-action: manipulation`, `overscroll-behavior: contain`, dan `env(safe-area-inset-bottom)`.

### C. Hasil Verifikasi Akhir Cycle 2
- **`code-ux-reviewer`**: **`APPROVED`** (semua item keamanan, aksesibilitas, fokus keyboard, dan visual diverifikasi bersih).
- **Live Browser QA (`http://127.0.0.1:3000`)**:
  - `/edukasi` Mobile `390×844`: **PASS** (banner 1 kolom rapi, SVG unclipped, fokus checkbox terjaga saat `click` & `Space`, `main = 1`, `.sk-skip-link = 1`).
  - `/admin` Desktop `1440×900`: **PASS** (`main = 1`).
  - Dark Mode & Chart.js di `/statistik` & `/`: **PASS** (kontras tajam, grafik 13 Kab/Kota re-render otomatis di mode gelap, kembali bersih ke mode terang).
  - Console errors: **`0`** | Failed internal `/api/*` requests: **`0`**.

---

## 6. Backlog & Roadmap Cycle 3+ (Siap Dilanjutkan)

1. **Polish Warna Judul Modal Dark Mode** *(catatan minor non-blocking dari `code-ux-reviewer`)*: Tambahkan override `[data-theme="dark"] #dmTitle` & `#shModalTitle` di `app.css` agar judul modal detail di `/live` dan `/evakuasi` makin kontras saat Mode Gelap Darurat.
2. **Integrasi Feed Cuaca & Gempa Real-Time BMKG**: Hubungkan endpoint publik BMKG (peringatan dini cuaca Kalsel & gempabumi terkini) melalui cache server-side `web/server.mjs` agar peringatan otomatis selalu mutakhir.
3. **Alur Pencarian Rute Aman Multi-Titik & Export PDF Laporan**: Tambahkan export rekap kejadian per Kabupaten/Kota ke CSV/PDF dari `/admin` dan rute alternatif evakuasi berbasis titik genangan aktif.
4. **Pengujian Otomatis Regresi (Playwright CI Script)**: Bungkus skenario QA Mobile + Desktop + Dark Mode + CRUD Admin menjadi skrip `npm test` sekali jalan untuk setiap siklus berikutnya.

---

## 7. Ringkasan Eksekusi Cycle 3 — Multi-Level RBAC (3 Tingkat) + Smooth Low-Memory Interactivity (v2.2)

### A. Arsitektur Multi-Level RBAC (Pengguna / Pegawai / Admin)
- **Autentikasi & Keamanan (`web/server.mjs`, `web/data/seed.mjs`)**:
  - Hashing password dengan **`crypto.scryptSync`** (16-byte random salt per akun) + **`crypto.timingSafeEqual`**, cookie sesi `sk_session` (`HttpOnly; SameSite=Lax`), auto-migrasi `migrateDb()` aman untuk *fresh install* maupun `db.json` lama, serta pembersihan ketat `password_hash` di seluruh respons API (`publicUserView`).
  - Endpoint `/api/auth/register` **mengunci `role: "pengguna"` secara permanen** (mencegah *privilege escalation*).
  - Invalidasi sesi otomatis saat akun dinonaktifkan atau password direset oleh Admin, serta proteksi anti *self-lockout* dan anti hapus Admin aktif terakhir.
  - **Ring Buffer Audit Log** (maks. 200 entri agar RAM konstan) mencatat seluruh mutasi penting lintas peran.

| Level | Peran | Portal & API | Hak Akses Utama | Batasan RBAC (403) |
|---|---|---|---|---|
| **Level 1** | **Pengguna (Masyarakat)** | `/akun` (`/api/pengguna/*`) | Registrasi mandiri, pantau riwayat laporan pribadi, batalkan laporan *Menunggu*, pantauan bencana & TMA domisili, simpan **Posko Favorit**, auto-prefill `/lapor` | Ditolak `403` di `/pegawai`, `/admin`, `/api/pegawai/*`, `/api/admin/*` |
| **Level 2** | **Pegawai (Petugas BPBD)** | `/pegawai` (`/api/pegawai/*`) | Verifikasi & tindak lanjut laporan warga, **Update TMA Sungai real-time** + preview sparkline, update okupansi/status posko, tambah/edit titik bencana lapangan | Tanpa hak hapus permanen (`DELETE` -> `403`), ditolak `403` di `/admin` & `/api/admin/*` |
| **Level 3** | **Administrator Sistem** | `/admin` (`/api/admin/*`) | Kendali penuh 6 tab: CRUD & hapus permanen laporan/bencana/posko/jenis simbol, kendali TMA, **Manajemen Akun Multi-Level**, dan **Log Audit Sistem** | Terproteksi dari hapus/nonaktifkan diri sendiri atau Admin terakhir |

### B. Interaktivitas Smooth & Hemat Memori
- **Smart Visibility-Aware Poller (`SIAGA.createPoller`) & Jam**: Otomatis menjeda polling 15 detik dan jam 1 detik saat tab tidak aktif (`document.hidden`), mencegah request menumpuk (`inFlight`), dan membersihkan timer pada `pagehide`.
- **Leaflet Canvas + Payload Fingerprint Diffing**: Semua 7 peta Leaflet menggunakan `preferCanvas: true` (menggantikan puluhan elemen SVG DOM dengan 1 kanvas ringan), serta *diff fingerprint* di `/`, `/live`, dan `/tv` agar marker & DOM tidak dibangun ulang bila data server belum berubah.
- **GPU-Only Micro-Interactions & `content-visibility: auto`**: Transisi hanya memakai `transform` & `opacity`, 1 `IntersectionObserver` bersama yang langsung `unobserve()` setelah muncul (`SIAGA.initReveal`), animasi angka KPI rAF sekali jalan (`SIAGA.animateNumber`), toast stack dibatasi maks 3 node DOM, `URL.revokeObjectURL` otomatis saat ganti video / `pagehide`, dan **Quick Command Search (`Ctrl+K` / `🔍`)** yang di-mount secara *lazy* hanya saat pertama dibuka.
- **Service Worker v4 (`sw.js`)**: Mengecualikan seluruh portal auth/role (`/masuk`, `/akun`, `/pegawai`, `/admin`) dan API privat agar status sesi selalu segar.

### C. Verifikasi Akhir Cycle 3
- **`code-ux-reviewer`**: **`APPROVED`** (semua temuan P0 *fresh-install*, P1 invalidasi sesi & audit log, dan P2 aksesibilitas/memori telah diperbaiki dan diverifikasi).
- **Live Browser QA (`http://127.0.0.1:3000`)**:
  - Uji penuh 3 level (`warga` -> `/akun` + 403 di `/pegawai` & `/admin`; `pegawai` -> `/pegawai` update TMA Sungai Martapura + 403 di `/admin`; `admin` -> `/admin` 6 tab, audit log, buat & hapus akun uji `qa_petugas`): **PASS**.
  - Quick Search `Ctrl+K`, scroll reveal, header Mobile `390×844`, dan header Desktop `1440×900` `/admin`: **PASS** (`0` console error, `0` failed API error).
