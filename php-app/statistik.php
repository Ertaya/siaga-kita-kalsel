<?php
require 'config.php';
$d = db();
$q = fn($s) => $d->query($s)->fetchAll(PDO::FETCH_KEY_PAIR);
$kb = $q("SELECT kabupaten,COUNT(*) FROM laporan WHERE kabupaten<>'' GROUP BY kabupaten ORDER BY 2 DESC");
$jn = $q('SELECT j.nama,COUNT(l.id) FROM jenis j LEFT JOIN laporan l ON l.jenis_id=j.id GROUP BY j.id');
$bulanan = $d->query("SELECT DATE_FORMAT(created_at,'%Y-%m') AS ym, COUNT(*) AS total, SUM(status='selesai') AS selesai, SUM(status IN('menunggu','diverifikasi','ditindaklanjuti')) AS proses FROM laporan WHERE created_at>=NOW()-INTERVAL 12 MONTH GROUP BY 1 ORDER BY 1 DESC")->fetchAll();
$cnt = fn($sql) => (int)$d->query($sql)->fetchColumn();
$totLaporan = $cnt('SELECT COUNT(*) FROM laporan');
$penanganan = $cnt("SELECT COUNT(*) FROM laporan WHERE status='ditindaklanjuti'");
$selesai = $cnt("SELECT COUNT(*) FROM laporan WHERE status='selesai'");
$aktif = $cnt('SELECT COUNT(*) FROM bencana WHERE aktif=1');
$menunggu = $cnt("SELECT COUNT(*) FROM laporan WHERE status='menunggu'");

page_head('Statistik Bencana Kalimantan Selatan');
?>
<section class="sk-charts-row">
  <div class="sk-card sk-chart-card">
    <h2>Laporan Berdasarkan Kabupaten/Kota</h2>
    <div class="sk-chart-box"><canvas id="cKab"></canvas></div>
  </div>
  <div class="sk-card sk-chart-card">
    <h2>Laporan Berdasarkan Jenis Bencana</h2>
    <div class="sk-chart-box"><canvas id="cJenis"></canvas></div>
  </div>
</section>

<section class="sk-stats-bottom">
  <div class="sk-card">
    <h2 style="margin:0 0 14px;font-size:1.15rem;font-weight:800;">Data Bulanan</h2>
    <div class="sk-table-wrap">
      <table class="sk-table tabular">
        <thead><tr><th>Bulan</th><th>Total Laporan</th><th>Selesai</th><th>Dalam Proses</th></tr></thead>
        <tbody>
          <?php if(!$bulanan): ?>
            <tr><td colspan="4">Belum ada data laporan pada 12 bulan terakhir.</td></tr>
          <?php else: foreach($bulanan as $r): ?>
            <tr>
              <td><strong><?=esc($r['ym'])?></strong></td>
              <td><?=(int)$r['total']?></td>
              <td style="color:var(--sk-selesai);font-weight:700"><?=(int)$r['selesai']?></td>
              <td style="color:var(--sk-siaga);font-weight:700"><?=(int)$r['proses']?></td>
            </tr>
          <?php endforeach; endif; ?>
        </tbody>
      </table>
    </div>
  </div>

  <div class="sk-kpi-stack">
    <div class="sk-kpi-banner">
      <div><div class="sk-kpi-val"><?=$totLaporan?></div><div class="sk-kpi-lbl">Total Laporan</div></div>
      <div><div class="sk-kpi-val"><?=$penanganan?></div><div class="sk-kpi-lbl">Penanganan</div></div>
      <div><div class="sk-kpi-val"><?=$selesai?></div><div class="sk-kpi-lbl">Selesai</div></div>
    </div>
    <div class="sk-kpi-banner">
      <div><div class="sk-kpi-val" style="color:var(--sk-primary)"><?=$aktif?></div><div class="sk-kpi-lbl">Bencana Aktif</div></div>
      <div><div class="sk-kpi-val" style="color:var(--sk-siaga)"><?=$menunggu?></div><div class="sk-kpi-lbl">Menunggu</div></div>
      <div><div class="sk-kpi-val" style="color:var(--sk-navy)">13</div><div class="sk-kpi-lbl">Kab/Kota</div></div>
    </div>
  </div>
</section>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
<script>
const KB=<?=json_encode($kb)?>, JN=<?=json_encode($jn)?>;
new Chart('cKab',{type:'bar',data:{labels:Object.keys(KB),datasets:[{label:'Laporan',data:Object.values(KB),backgroundColor:'#163C60',borderRadius:6,maxBarThickness:36}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}}});
new Chart('cJenis',{type:'pie',data:{labels:Object.keys(JN),datasets:[{data:Object.values(JN),backgroundColor:['#163C60','#C81E25','#0C7A43','#D97706','#0284C7','#64748B'],borderColor:'#fff',borderWidth:2}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'right'}}}});
</script>
<?php page_foot();?>
