// Realistic Kalimantan Selatan mock dataset matching `database.sql` schema
window.SIAGA_DATA = {
  kabupaten: [
    'Banjarmasin', 'Banjarbaru', 'Banjar', 'Barito Kuala', 'Tapin',
    'Hulu Sungai Selatan', 'Hulu Sungai Tengah', 'Hulu Sungai Utara',
    'Balangan', 'Tabalong', 'Tanah Laut', 'Tanah Bumbu', 'Kotabaru'
  ],
  jenis: [
    { id: 1, nama: 'Banjir', ikon: '🌊', warna: '#163C60' },
    { id: 2, nama: 'Banjir Rob', ikon: '🌀', warna: '#0284C7' },
    { id: 3, nama: 'Karhutla', ikon: '🔥', warna: '#C81E25' },
    { id: 4, nama: 'Tanah Longsor', ikon: '⛰️', warna: '#0C7A43' },
    { id: 5, nama: 'Angin Puting Beliung', ikon: '🌪️', warna: '#D97706' },
    { id: 6, nama: 'Abrasi', ikon: '🏖️', warna: '#64748B' }
  ],
  kpi: {
    terverifikasi: 297,
    penanganan: 24,
    selesai: 56,
    bencanaAktif: 6,
    menunggu: 14,
    kabTerpantau: 13
  },
  bencana: [
    {
      id: 1,
      judul: 'Genangan Banjir Sungai Martapura',
      nama: 'Banjir',
      ikon: '🌊',
      warna: '#C81E25',
      lokasi: 'Jl. Veteran & Pengambangan',
      kabupaten: 'Banjarmasin',
      lat: -3.2800,
      lng: 114.5600,
      radius_km: 4.5,
      tingkat: 'awas',
      statusLabel: 'Menunggu',
      pillColor: '#D97706',
      deskripsi: 'Ketinggian air 40–70 cm akibat pasang sungai dan hujan deras. Gunakan rute alternatif melalui Jl. Ahmad Yani.'
    },
    {
      id: 2,
      judul: 'Titik Panas Kebakaran Lahan Gambut',
      nama: 'Karhutla',
      ikon: '🔥',
      warna: '#C81E25',
      lokasi: 'Rantau & Binuang',
      kabupaten: 'Tapin',
      lat: -2.9300,
      lng: 115.0500,
      radius_km: 5.0,
      tingkat: 'awas',
      statusLabel: 'Kebakaran Hutan',
      pillColor: '#163C60',
      deskripsi: 'Tim Manggala Agni dan BPBD melakukan pemadaman darat serta water bombing di area gambut.'
    },
    {
      id: 3,
      judul: 'Banjir Kiriman Kec. Martapura Timur',
      nama: 'Banjir',
      ikon: '🌊',
      warna: '#D97706',
      lokasi: 'Martapura Timur & Astambul',
      kabupaten: 'Banjar',
      lat: -3.4100,
      lng: 114.9500,
      radius_km: 6.0,
      tingkat: 'siaga',
      statusLabel: 'Diverifikasi',
      pillColor: '#163C60',
      deskripsi: 'Debit air meningkat di bantaran sungai, posko evakuasi telah dibuka di balai desa.'
    },
    {
      id: 4,
      judul: 'Longsor Tebing Jalan Poros',
      nama: 'Tanah Longsor',
      ikon: '⛰️',
      warna: '#D97706',
      lokasi: 'Kec. Haruyan & Barabai',
      kabupaten: 'Hulu Sungai Tengah',
      lat: -2.5600,
      lng: 115.3800,
      radius_km: 3.5,
      tingkat: 'siaga',
      statusLabel: 'Ditindaklanjuti',
      pillColor: '#D97706',
      deskripsi: 'Alat berat PUPR dan relawan BPBD sedang membersihkan material longsor di bahu jalan.'
    },
    {
      id: 5,
      judul: 'Genangan Pesisir Takisung',
      nama: 'Banjir Rob',
      ikon: '🌀',
      warna: '#CA8A04',
      lokasi: 'Pantai Takisung & Pelaihari',
      kabupaten: 'Tanah Laut',
      lat: -3.8600,
      lng: 114.6600,
      radius_km: 4.0,
      tingkat: 'waspada',
      statusLabel: 'Waspada',
      pillColor: '#C81E25',
      deskripsi: 'Waspada pasang maksimum laut sore hingga malam hari di kawasan pemukiman pesisir.'
    },
    {
      id: 6,
      judul: 'Penanganan Banjir Tanjung Selesai',
      nama: 'Banjir',
      ikon: '✓',
      warna: '#0C7A43',
      lokasi: 'Kec. Tanjung & Murung Pudak',
      kabupaten: 'Tabalong',
      lat: -2.1800,
      lng: 115.4100,
      radius_km: 3.0,
      tingkat: 'waspada',
      statusLabel: 'Selesai',
      pillColor: '#0C7A43',
      deskripsi: 'Air sudah surut dan akses jalan nasional kembali normal dilalui kendaraan roda dua maupun empat.'
    }
  ],
  // Safe route polyline avoiding flood zones (Banjarmasin -> Banjarbaru -> Pelaihari -> Tanah Bumbu)
  ruteAman: [
    [-3.3290, 114.5900],
    [-3.4100, 114.7200],
    [-3.5300, 114.8450],
    [-3.7700, 114.7900],
    [-3.8100, 115.0500],
    [-3.6800, 115.3900]
  ],
  kontakPrioritas: [
    { nama: 'BPBD Prov. Kalsel', nomor: '(0511) 4777-112', tel: '05114777112', badge: '24 Jam', ket: 'Pusdalops Penanggulangan Bencana Provinsi Kalsel' },
    { nama: 'SAR Banjarmasin', nomor: '(0511) 4707-115', tel: '05114707115', badge: 'Basarnas', ket: 'Kantor Pencarian dan Pertolongan Kelas A Banjarmasin' },
    { nama: 'Dinas Kesehatan', nomor: '(0511) 3355-118', tel: '05113355118', badge: 'Medis', ket: 'Public Safety Center (PSC) & Ambulans Prov. Kalsel' }
  ],
  kontakNasional: [
    { nama: 'Darurat Terpadu', nomor: '112', keterangan: 'Layanan panggilan darurat bebas pulsa 24 jam' },
    { nama: 'BNPB', nomor: '117', keterangan: 'Badan Nasional Penanggulangan Bencana' },
    { nama: 'Basarnas', nomor: '115', keterangan: 'Pencarian dan pertolongan kecelakaan/bencana' },
    { nama: 'Ambulans / PSC', nomor: '118', keterangan: 'Layanan ambulans gawat darurat medis' },
    { nama: 'Pemadam Kebakaran', nomor: '113', keterangan: 'Kebakaran pemukiman, lahan, dan penyelamatan' },
    { nama: 'Polisi', nomor: '110', keterangan: 'Kepolisian & pengamanan jalur evakuasi' }
  ],
  statistik: {
    perKabupaten: {
      labels: ['Banjarmasin', 'Banjar', 'Banjarbaru', 'Barito Kuala', 'Tanah Laut', 'HST', 'Tabalong', 'Kotabaru'],
      values: [68, 54, 42, 38, 31, 26, 20, 18]
    },
    perJenis: {
      labels: ['Banjir', 'Karhutla', 'Tanah Longsor', 'Puting Beliung', 'Banjir Rob'],
      values: [148, 72, 41, 22, 14],
      colors: ['#163C60', '#C81E25', '#0C7A43', '#D97706', '#0284C7']
    },
    bulanan: [
      { bulan: 'Januari', total: 64, selesai: 58, proses: 6 },
      { bulan: 'Februari', total: 52, selesai: 49, proses: 3 },
      { bulan: 'Maret', total: 48, selesai: 44, proses: 4 },
      { bulan: 'April', total: 39, selesai: 36, proses: 3 },
      { bulan: 'Mei', total: 45, selesai: 41, proses: 4 },
      { bulan: 'Juni', total: 49, selesai: 45, proses: 4 }
    ]
  },
  gempaBmkg: [
    { waktu: '28 Nov 2026 04:12 WITA', mag: '3.4', wilayah: '48 km Timur Laut Kotabaru, Kalimantan Selatan', kedalaman: '10 km' },
    { waktu: '19 Nov 2026 21:45 WITA', mag: '4.1', wilayah: '62 km Tenggara Tanah Bumbu, Kalimantan Selatan', kedalaman: '12 km' }
  ],
  berita: [
    {
      judul: 'BPBD & Masyarakat Kalimantan Selatan Siagakan Posko Banjir dan Jalur Evakuasi Aman di 13 Kabupaten/Kota',
      sumber: 'BPBD Prov. Kalsel',
      tanggal: '30 Nov 2026 · 08:40 WITA',
      kategori: 'Banjir',
      ringkasan: 'Sinergi BPBD Provinsi, relawan BPK, dan warga memperbarui pemetaan rute alternatif bebas genangan di koridor Banjarmasin–Martapura.',
      url: '#'
    },
    {
      judul: 'BMKG Kalsel Keluarkan Peringatan Dini Hujan Lebat Disertai Angin Kencang di Wilayah Banjar dan Tanah Laut',
      sumber: 'BMKG Syamsudin Noor',
      tanggal: '29 Nov 2026 · 17:15 WITA',
      kategori: 'Puting Beliung',
      ringkasan: 'Masyarakat diimbau memantau peta rawan bencana secara berkala dan melaporkan genangan atau pohon tumbang lewat Siaga Kita.',
      url: '#'
    },
    {
      judul: 'Tim Gabungan Manggala Agni dan BPBD Padamkan Titik Api Lahan Gambut di Pinggiran Banjarbaru',
      sumber: 'Antara Kalsel',
      tanggal: '28 Nov 2026 · 14:20 WITA',
      kategori: 'Karhutla',
      ringkasan: 'Berbekal laporan cepat masyarakat disertai koordinat pinpoint, tim berhasil melokalisir kebakaran sebelum meluas ke pemukiman.',
      url: '#'
    },
    {
      judul: 'Penanganan Longsor Bahu Jalan Hulu Sungai Tengah Rampung 80%, Lalu Lintas Mulai Dibuka Bergantian',
      sumber: 'Banjarmasin Post',
      tanggal: '27 Nov 2026 · 11:05 WITA',
      kategori: 'Tanah Longsor',
      ringkasan: 'Petugas gabungan memasang rambu peringatan siaga serta menempatkan alat berat di titik rawan lereng Meratus.',
      url: '#'
    }
  ]
};

window.SIAGA_LOGO_SVG = `
<svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
  <path d="M20 4V9M9 9.5L12.5 13M31 9.5L27.5 13M4.5 19H9M35.5 19H31" stroke="#C81E25" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M12.5 28V20.5C12.5 16.36 15.86 13 20 13C24.14 13 27.5 16.36 27.5 20.5V28H12.5Z" fill="#DF2027"/>
  <rect x="17.2" y="16.5" width="2.4" height="8" rx="1.2" fill="#FFFFFF" opacity="0.88"/>
  <rect x="9.5" y="28" width="21" height="4.5" rx="2.25" fill="#163C60"/>
  <rect x="7.5" y="32.5" width="25" height="3" rx="1.5" fill="#111827"/>
</svg>`;
