---
title: SIAGA KITA Kalimantan Selatan
emoji: 🚨
colorFrom: red
colorTo: blue
sdk: docker
app_port: 7860
pinned: false
---

# SIAGA KITA — Google Stitch Pack & Web Realization

Proyek ini mengonversi folder sumber `C:\Users\asus\Downloads\web Siaga kita` (`RDP lengkap` PHP 8 + MySQL + 2 mockup WhatsApp) menjadi paket lengkap yang **siap diterima Google Stitch** sekaligus **realisasi web fungsional** (prototipe HTML interaktif + kode PHP siap deploy).

## Struktur Folder

| File / Folder | Fungsi |
|---|---|
| `DESIGN.md` | Spesifikasi resmi Google Stitch (YAML design tokens + 8 bagian kanonik) hasil ekstraksi warna, tipografi, layout, dan komponen dari mockup WhatsApp. Import di **Stitch → Settings → Design System → Import `DESIGN.md`**. |
| `STITCH_PROMPTS.md` | Prompt terstruktur siap copy-paste untuk 6 layar utama (Beranda & Peta, Form Pelaporan 3-Langkah, Kontak Darurat & Tombol Panik, Statistik, Berita & BMKG, Login/Dashboard Admin) dengan teks Bahasa Indonesia yang rapi. |
| `PRD_SIAGA_KITA.md` | Pemetaan arsitektur database (`database.sql`) dan seluruh rute PHP ke layar UI. |
| `stitch-references/` | 4 gambar referensi layar bersih yang sudah dipisahkan dari kolase WhatsApp (`01-beranda-peta.png`, `02-kontak-darurat.png`, `03-statistik-bencana.png`, `04-form-pelaporan.png`) siap diunggah ke mode Image/Redesign Google Stitch. |
| `scripts/push-to-stitch.mjs` | Skrip otomasi Node.js berbasis `@google/stitch-sdk` untuk langsung membuat project di Google Stitch, sinkron `DESIGN.md`, dan generate semua layar memakai `STITCH_API_KEY`. |
| `mcp-stitch.json` | Template konfigurasi MCP server Google Stitch (`@_davideast/stitch-mcp`) untuk koneksi langsung dari IDE / agent. |
| `prototype/` | Realisasi prototipe web statis interaktif (Leaflet map + rute aman, wizard 3 langkah, tombol panik + modal GPS, Chart.js statistik, berita BMKG, demo admin) yang bisa langsung dibuka di browser tanpa MySQL. |
| `php-app/` | Versi upgrade dari `RDP lengkap` (PHP 8 + MySQL) yang seluruh halaman publik & adminnya sudah memakai tampilan baru + tambahan halaman publik `statistik.php`. |

## Menjalankan Pratinjau Prototipe
```powershell
node scripts/preview-server.mjs
# Buka http://127.0.0.1:4173
```

## Push Otomatis ke Google Stitch (Opsi API Key)
1. Buka [https://stitch.withgoogle.com](https://stitch.withgoogle.com) → **Settings → API Keys** → buat API key.
2. Jalankan:
```powershell
npm install
$env:STITCH_API_KEY="st_xxxx"
npm run push:stitch
```
