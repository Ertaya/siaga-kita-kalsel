<?php
require 'config.php';
$d = db();
$cnt = fn($sql) => (int)$d->query($sql)->fetchColumn();
$terverifikasi = $cnt("SELECT COUNT(*) FROM laporan WHERE status IN('diverifikasi','ditindaklanjuti','selesai')");
$penanganan = $cnt("SELECT COUNT(*) FROM laporan WHERE status='ditindaklanjuti'");
$selesai = $cnt("SELECT COUNT(*) FROM laporan WHERE status='selesai'");

page_head('Peta Rawan Bencana Kalimantan Selatan', '', false, 'page-home', false);
?>
<div id="peringatan"></div>

<section class="sk-hero">
  <div>
    <h1 class="sk-hero-title">
      <span class="sk-crimson">Siaga Kita:</span> Bersama Menghadapi Bencana di Kalimantan Selatan
    </h1>
    <p class="sk-hero-desc">
      Pantau peta bencana real-time, dapatkan rute aman, dan laporkan kejadian di sekitar Anda untuk respon cepat dari BPBD.
    </p>

    <div class="sk-cta-grid">
      <a class="sk-cta-tier sk-cta-tier-red" href="lapor.php">
        <div class="sk-cta-btn sk-cta-btn-red">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          <span>Kirim Laporan Bencana</span>
        </div>
        <div class="sk-cta-sub">Kirim laporan cepat &amp; bukti foto</div>
      </a>

      <a class="sk-cta-tier sk-cta-tier-navy" href="#daftar-bencana">
        <div class="sk-cta-btn sk-cta-btn-navy">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F5B952" stroke-width="2.2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>
          <span>Lihat Peta Rawan Bencana</span>
        </div>
        <div class="sk-cta-sub">BPBD &amp; Masyarakat Kalsel</div>
      </a>
    </div>
  </div>

  <div class="sk-map-shell" id="mapShell">
    <div id="map"></div>
    <div class="sk-map-toolbar">
      <div class="sk-map-ctrl-group">
        <button type="button" class="sk-map-ctrl-btn" id="btnZoomIn" title="Perbesar">+</button>
        <button type="button" class="sk-map-ctrl-btn" id="btnZoomOut" title="Perkecil">−</button>
      </div>
      <div class="sk-map-ctrl-group">
        <button type="button" class="sk-map-ctrl-btn" id="btnLocate" title="Lokasi Saya">📍</button>
        <button type="button" class="sk-map-ctrl-btn active" id="btnRoute" title="Tampilkan Rute Aman">〰</button>
        <button type="button" class="sk-map-ctrl-btn" id="btnResetMap" title="Reset Kalsel">⤢</button>
      </div>
    </div>
    <div class="sk-map-legend">
      <h4>Legenda</h4>
      <div class="sk-legend-item"><span class="sk-dot sk-dot-red"></span><span>Bencana aktif (Awas)</span></div>
      <div class="sk-legend-item"><span class="sk-dot sk-dot-orange"></span><span>Ditindaklanjuti / Siaga</span></div>
      <div class="sk-legend-item"><span class="sk-dot sk-dot-green"></span><span>Selesai</span></div>
      <div class="sk-legend-item"><span class="sk-line-green"></span><span>Rute aman menghindari jalan terendam banjir</span></div>
    </div>
  </div>
</section>

<section class="sk-features">
  <a class="sk-feature-item" href="#daftar-bencana">
    <div class="sk-feature-icon sk-fi-red">📍</div>
    <div>
      <h3>Peta Rawan Bencana &amp; Rute Aman</h3>
      <p>Jalur alternatif saat banjir serta peringatan dini radius bahaya BPBD.</p>
    </div>
  </a>
  <a class="sk-feature-item" href="lapor.php">
    <div class="sk-feature-icon sk-fi-amber">📷</div>
    <div>
      <h3>Pelaporan Masyarakat</h3>
      <p>Form cepat untuk mengunggah bukti foto dan menandai lokasi di peta.</p>
    </div>
  </a>
  <a class="sk-feature-item" href="kontak.php">
    <div class="sk-feature-icon sk-fi-pink">📞</div>
    <div>
      <h3>Kontak Darurat Cepat</h3>
      <p>Tombol langsung ke BPBD, SAR, dan tim penyelamat 24 jam.</p>
    </div>
  </a>
  <a class="sk-feature-item" href="statistik.php">
    <div class="sk-feature-icon sk-fi-slate">📊</div>
    <div>
      <h3>Statistik Bencana</h3>
      <p>Grafik per kabupaten/kota serta progres penanggulangan bencana.</p>
    </div>
  </a>
</section>

<section class="sk-home-bottom">
  <div>
    <div class="sk-section-head">
      <h2>Informasi &amp; Berita Terkini</h2>
      <a class="sk-link-more" href="berita.php">Lihat semua berita →</a>
    </div>
    <a class="sk-news-featured" href="berita.php">
      <div class="sk-news-thumb">
        <span class="sk-news-thumb-tag">BMKG &amp; BPBD Kalsel</span>
        <strong style="font-size:0.95rem;line-height:1.3">Kronologi Gempa &amp; Berita Bencana</strong>
      </div>
      <div>
        <div class="sk-news-meta">Pembaruan Otomatis · Kalimantan Selatan</div>
        <h3>BPBD &amp; Masyarakat Kalimantan Selatan — Pantauan Bencana &amp; Info BMKG</h3>
        <p>Akses data gempa terkini BMKG wilayah Kalimantan dan berita bencana Kalimantan Selatan yang diperbarui secara berkala.</p>
      </div>
    </a>
  </div>

  <div>
    <div class="sk-section-head">
      <h2>Ringkasan Laporan</h2>
      <a class="sk-link-more" href="statistik.php">Detail grafik →</a>
    </div>
    <div class="sk-kpi-banner">
      <div><div class="sk-kpi-val"><?=$terverifikasi?></div><div class="sk-kpi-lbl">Laporan Terverifikasi</div></div>
      <div><div class="sk-kpi-val"><?=$penanganan?></div><div class="sk-kpi-lbl">Dalam Penanganan</div></div>
      <div><div class="sk-kpi-val"><?=$selesai?></div><div class="sk-kpi-lbl">Selesai</div></div>
    </div>
  </div>
</section>

<section id="daftar-bencana" style="margin-top:36px;">
  <div class="sk-card">
    <div class="sk-section-head">
      <div>
        <h2 style="margin:0;font-size:1.25rem;">Daftar Kejadian Bencana Aktif</h2>
        <small style="color:var(--sk-text-subtle)">Diperbarui otomatis tiap 15 detik. Kuning = waspada, oranye = siaga, merah = awas.</small>
      </div>
      <div class="sk-chips" style="margin:0" id="filterTingkat">
        <button type="button" class="sk-chip active" data-t="semua">Semua</button>
        <button type="button" class="sk-chip" data-t="awas">Awas</button>
        <button type="button" class="sk-chip" data-t="siaga">Siaga</button>
        <button type="button" class="sk-chip" data-t="waspada">Waspada</button>
      </div>
    </div>
    <div class="sk-table-wrap">
      <table class="sk-table">
        <thead><tr><th>Jenis</th><th>Kejadian &amp; Lokasi</th><th>Kabupaten/Kota</th><th>Tingkat</th><th>Navigasi</th></tr></thead>
        <tbody id="daftarBody"></tbody>
      </table>
    </div>
  </div>
</section>
<?php page_foot();?><script>initPeta()</script>
