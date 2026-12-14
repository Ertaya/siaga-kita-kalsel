# PRD & Arsitektur Teknis — SIAGA KITA (Kalimantan Selatan)

Dokumen ini merangkum seluruh fitur, struktur database, dan alur halaman dari proyek sumber (`RDP lengkap`, PHP 8 + MySQL) yang telah dipetakan ke desain antarmuka target (`WhatsApp UI Mockups`) agar **Google Stitch** maupun developer memiliki konteks penuh saat menghasilkan atau mengintegrasikan UI.

---

## 1. Ringkasan Produk
- **Nama Aplikasi:** SIAGA KITA (`siagakita.com`)
- **Cakupan Wilayah:** 13 Kabupaten/Kota di Provinsi Kalimantan Selatan:
  `Banjarmasin`, `Banjarbaru`, `Banjar`, `Barito Kuala`, `Tapin`, `Hulu Sungai Selatan`, `Hulu Sungai Tengah`, `Hulu Sungai Utara`, `Balangan`, `Tabalong`, `Tanah Laut`, `Tanah Bumbu`, `Kotabaru`.
- **Tujuan Utama:**
  1. Pemantauan peta rawan bencana & radius bahaya secara real-time (auto-refresh 15 detik + deteksi jarak GPS pengguna terhadap radius bahaya + rekomendasi rute aman menghindari banjir).
  2. Pelaporan kejadian bencana oleh masyarakat secara cepat dengan penandaan titik peta (pinpoint), unggah bukti foto/video (JPG/PNG/WEBP/MP4 maks 8 MB), dan pelacakan status penanganan.
  3. Akses instan nomor darurat BPBD/SAR/Dinas Kesehatan/112 + Tombol Panik dengan koordinat GPS.
  4. Agregasi informasi terkini (Gempa BMKG Kalimantan real-time JSON + berita bencana Kalimantan Selatan via Google News RSS).
  5. Transparansi statistik bencana (per kabupaten/kota, per jenis bencana, tren bulanan, ringkasan KPI).
  6. Portal Admin BPBD untuk mengelola data bencana, simbol/jenis bencana, verifikasi laporan warga, dan pemantauan dashboard.

---

## 2. Struktur Data (`database.sql`)

| Tabel | Kolom Utama | Fungsi di UI |
|---|---|---|
| `admin` | `id`, `username`, `password` (bcrypt) | Login portal admin (`/admin/login.php`) |
| `jenis` | `id`, `nama`, `ikon`, `warna` | 6 jenis default: Banjir (`#1976d2`), Banjir Rob (`#0097a7`), Karhutla (`#e64a19`), Tanah Longsor (`#795548`), Angin Puting Beliung (`#607d8b`), Abrasi (`#fbc02d`) |
| `bencana` | `id`, `jenis_id`, `judul`, `lokasi`, `kabupaten`, `lat`, `lng`, `radius_km`, `tingkat` (`waspada`/`siaga`/`awas`), `deskripsi`, `aktif`, `created_at` | Marker & lingkaran radius bahaya di peta publik + tabel kejadian aktif + CRUD admin |
| `laporan` | `id`, `nama`, `telp`, `jenis_id`, `lokasi`, `kabupaten`, `lat`, `lng`, `deskripsi`, `bukti`, `status` (`menunggu`/`diverifikasi`/`ditindaklanjuti`/`selesai`), `catatan`, `created_at` | Form pelaporan 3 langkah, pin laporan terverifikasi 3 hari terakhir di peta, KPI ringkas, grafik statistik, dan panel verifikasi admin |
| `kontak` | `id`, `nama`, `nomor`, `keterangan` | Halaman Kontak Darurat (`tel:` one-tap) + kartu prioritas BPBD Prov. Kalsel, SAR Banjarmasin, Dinas Kesehatan, 112, BNPB 117, Basarnas 115, Ambulans 118, Damkar 113, Polisi 110 |

---

## 3. Peta Halaman & Keterkaitan Desain

| # | Rute PHP / Prototipe | Referensi Mockup | Elemen Utama |
|---|---|---|---|
| 1 | `index.php` (`Beranda & Peta`) | `stitch-references/01-beranda-peta.png` | Navbar, Hero 2 kolom, Dual CTA Card (Merah & Navy berbingkai emas), Peta Interaktif Kalsel + Legenda + Rute Aman + Banner Peringatan Radius GPS, 4 Feature Highlights, Informasi & Berita Terkini + Kartu KPI 3-kolom, Tabel Kejadian Aktif |
| 2 | `lapor.php` (`Form Pelaporan`) | `stitch-references/04-form-pelaporan.png` | Form Wizard 3 langkah dengan progress bar merah di atas kartu (`1/3 Lokasi & Jenis`, `2/3 Bukti Foto/Video`, `3/3 Identitas & Kirim`), peta `Pinpoint Lokasi` + tombol GPS, dropzone unggah bukti, kotak `Tips Laporan Efektif` |
| 3 | `kontak.php` (`Kontak Darurat`) | `stitch-references/02-kontak-darurat.png` | Grid 2×2 kartu prioritas (BPBD Prov. Kalsel, SAR Banjarmasin, Dinas Kesehatan, + kartu blush **Tombol Panik** dengan tombol merah berpendar + modal darurat GPS/112), daftar lengkap kontak darurat nasional & kabupaten |
| 4 | `statistik.php` (`Statistik Publik`) | `stitch-references/03-statistik-bencana.png` | Grafik batang `Laporan Berdasarkan Kabupaten/Kota` (navy), grafik pie `Laporan Berdasarkan Jenis Bencana`, tabel `Data Bulanan` (`Bulan`, `Total Laporan`, `Selesai`, `Dalam Proses`), kartu KPI ringkas di sebelah kanan |
| 5 | `berita.php` (`Berita Utama`) | Selaras `DESIGN.md` | Banner/tabel Gempa Terkini BMKG Kalimantan + grid berita bencana Kalsel terbaru dengan filter kategori |
| 6 | `admin/login.php` | Selaras `DESIGN.md` | Kartu login terpusat dengan logo SIAGA KITA, input Username & Password, tombol masuk navy |
| 7 | `admin/index.php` | Selaras `DESIGN.md` | Navigasi Admin BPBD, 4 kartu KPI (Bencana Aktif, Menunggu, Ditindaklanjuti, Selesai), tabel Laporan Terbaru dengan tombol Kelola |
| 8 | `admin/bencana.php`, `jenis.php`, `laporan.php`, `statistik.php` | Selaras `DESIGN.md` | CRUD titik bencana + peta picker, editor simbol/warna jenis bencana, kartu review laporan + preview foto/video + update status & catatan, grafik statistik admin |
