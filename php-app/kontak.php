<?php
require 'config.php';
$kontak = db()->query('SELECT * FROM kontak ORDER BY id')->fetchAll();
page_head('Kontak Darurat & Penyelamat');
$phoneSvg = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z"/></svg>';
$featured = array_slice($kontak, 0, 3);
?>
<section class="sk-emergency-grid">
  <?php foreach($featured as $k): $tel=preg_replace('/[^0-9+]/','',$k['nomor']); ?>
  <div class="sk-contact-card">
    <div class="sk-contact-head">
      <h2><?=esc($k['nama'])?></h2>
      <span class="sk-badge sk-badge-navy">24 Jam</span>
    </div>
    <a class="sk-contact-call" href="tel:<?=esc($tel)?>">
      <span class="sk-phone-circle"><?=$phoneSvg?></span>
      <span>
        <span class="sk-phone-number"><?=esc($k['nomor'])?></span>
        <span class="sk-phone-hint"><?=esc($k['keterangan'])?></span>
      </span>
    </a>
  </div>
  <?php endforeach; ?>

  <div class="sk-panic-card">
    <h2>Tombol Panik</h2>
    <button type="button" class="sk-panic-btn" id="btnPanic">Tombol Panik</button>
    <p class="sk-panic-note">Panggil Darurat 112 &amp; ambil titik koordinat GPS Anda</p>
  </div>
</section>

<section class="sk-card">
  <div class="sk-section-head">
    <div>
      <h2 style="margin:0;font-size:1.2rem;">Seluruh Layanan Darurat Terdaftar</h2>
      <small style="color:var(--sk-text-subtle)">Nomor BPBD, pemadam, dan puskesmas tiap kabupaten/kota diisi admin pada tabel <code>kontak</code>.</small>
    </div>
  </div>
  <div class="sk-table-wrap">
    <table class="sk-table">
      <thead><tr><th>Layanan</th><th>Nomor</th><th>Keterangan</th></tr></thead>
      <tbody>
        <?php foreach($kontak as $k): $tel=preg_replace('/[^0-9+]/','',$k['nomor']); ?>
        <tr>
          <td><strong><?=esc($k['nama'])?></strong></td>
          <td><a class="sk-btn sk-btn-sm sk-btn-crimson tabular" href="tel:<?=esc($tel)?>">📞 <?=esc($k['nomor'])?></a></td>
          <td style="color:var(--sk-text-muted)"><?=esc($k['keterangan'])?></td>
        </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</section>

<div class="sk-modal-backdrop" id="panicModal" role="dialog" aria-modal="true">
  <div class="sk-modal">
    <h3>🚨 Mode Panggilan Darurat Aktif</h3>
    <p style="margin:0 0 12px;font-size:0.93rem;color:#374151;">Pilih layanan darurat segera dan sampaikan koordinat lokasi Anda kepada operator.</p>
    <div id="panicGps" class="sk-alert sk-alert-warn">📍 Mengambil koordinat GPS...</div>
    <div class="sk-modal-actions">
      <a class="sk-btn sk-btn-crimson sk-btn-full" href="tel:112">📞 Panggil Darurat Terpadu (112)</a>
      <a class="sk-btn sk-btn-navy sk-btn-full" href="tel:115">🚤 Panggil Basarnas / SAR (115)</a>
      <a class="sk-btn sk-btn-outline sk-btn-full" href="lapor.php">📷 Kirim Laporan Cepat + Lokasi</a>
      <button type="button" class="sk-btn sk-btn-ghost sk-btn-full" onclick="document.getElementById('panicModal').classList.remove('open')">Tutup</button>
    </div>
  </div>
</div>
<?php page_foot();?>
<script>
document.getElementById('btnPanic').onclick=()=>{
  const m=document.getElementById('panicModal'),g=document.getElementById('panicGps');
  m.classList.add('open');
  navigator.geolocation?.getCurrentPosition(p=>{
    g.className='sk-alert sk-alert-ok';
    g.innerHTML=`📍 Koordinat Anda: <strong>${p.coords.latitude.toFixed(5)}, ${p.coords.longitude.toFixed(5)}</strong>`;
  },()=>{g.textContent='📍 GPS belum aktif — hubungi 112 atau 115 sekarang.';});
};
</script>
