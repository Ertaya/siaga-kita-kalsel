<?php
require '_auth.php';
$d=db();
$c=fn($q)=>(int)$d->query($q)->fetchColumn();
page_head('Dashboard Admin','../',true);
?>
<section class="sk-admin-kpis">
  <div class="sk-admin-kpi kpi-red"><div class="sk-admin-kpi-label">Bencana Aktif</div><div class="sk-admin-kpi-val"><?=$c('SELECT COUNT(*) FROM bencana WHERE aktif=1')?></div></div>
  <div class="sk-admin-kpi kpi-amber"><div class="sk-admin-kpi-label">Laporan Menunggu</div><div class="sk-admin-kpi-val"><?=$c("SELECT COUNT(*) FROM laporan WHERE status='menunggu'")?></div></div>
  <div class="sk-admin-kpi"><div class="sk-admin-kpi-label">Ditindaklanjuti</div><div class="sk-admin-kpi-val"><?=$c("SELECT COUNT(*) FROM laporan WHERE status='ditindaklanjuti'")?></div></div>
  <div class="sk-admin-kpi kpi-green"><div class="sk-admin-kpi-label">Selesai</div><div class="sk-admin-kpi-val"><?=$c("SELECT COUNT(*) FROM laporan WHERE status='selesai'")?></div></div>
</section>

<section class="sk-card">
  <div class="sk-section-head">
    <h2>Laporan Terbaru</h2>
    <a class="sk-btn sk-btn-sm sk-btn-crimson" href="bencana.php">+ Kelola Titik Bencana</a>
  </div>
  <div class="sk-table-wrap">
    <table class="sk-table">
      <thead><tr><th>Waktu</th><th>Pelapor</th><th>Jenis</th><th>Status</th><th>Aksi</th></tr></thead>
      <tbody>
        <?php foreach($d->query('SELECT l.*,j.nama jn FROM laporan l JOIN jenis j ON j.id=l.jenis_id ORDER BY l.id DESC LIMIT 8') as $r): ?>
        <tr>
          <td><?=esc($r['created_at'])?></td>
          <td><strong><?=esc($r['nama'])?></strong></td>
          <td><?=esc($r['jn'])?></td>
          <td><span class="sk-badge sk-badge-<?=esc($r['status'])?>"><?=esc($r['status'])?></span></td>
          <td><a class="sk-btn sk-btn-sm sk-btn-navy" href="laporan.php#r<?=$r['id']?>">Kelola</a></td>
        </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</section>
<?php page_foot('../');
