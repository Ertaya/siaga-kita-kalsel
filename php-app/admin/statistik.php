<?php
require '_auth.php';
$d=db();
$q=fn($s)=>$d->query($s)->fetchAll(PDO::FETCH_KEY_PAIR);
$st=$q('SELECT status,COUNT(*) FROM laporan GROUP BY status');
$jn=$q('SELECT j.nama,COUNT(l.id) FROM jenis j LEFT JOIN laporan l ON l.jenis_id=j.id GROUP BY j.id');
$bl=$q("SELECT DATE_FORMAT(created_at,'%Y-%m'),COUNT(*) FROM laporan WHERE created_at>=NOW()-INTERVAL 12 MONTH GROUP BY 1 ORDER BY 1");
$kb=$q("SELECT kabupaten,COUNT(*) FROM laporan WHERE kabupaten<>'' GROUP BY kabupaten");
page_head('Statistik Laporan','../',true);
?>
<section class="sk-charts-row">
  <div class="sk-card sk-chart-card"><h2>Per Status Penanganan</h2><div class="sk-chart-box"><canvas id="c1"></canvas></div></div>
  <div class="sk-card sk-chart-card"><h2>Per Jenis Bencana</h2><div class="sk-chart-box"><canvas id="c2"></canvas></div></div>
</section>
<section class="sk-charts-row">
  <div class="sk-card sk-chart-card"><h2>Tren 12 Bulan Terakhir</h2><div class="sk-chart-box"><canvas id="c3"></canvas></div></div>
  <div class="sk-card sk-chart-card"><h2>Per Kabupaten/Kota</h2><div class="sk-chart-box"><canvas id="c4"></canvas></div></div>
</section>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
<script>
const D=<?=json_encode(compact('st','jn','bl','kb'))?>;
const colors=['#163C60','#C81E25','#0C7A43','#D97706','#0284C7','#64748B'];
const mk=(id,t,o,l,single)=>new Chart(id,{type:t,data:{labels:Object.keys(o),datasets:[{label:l,data:Object.values(o),backgroundColor:single?'#163C60':colors,borderColor:'#163C60',borderRadius:6}]},options:{responsive:true,maintainAspectRatio:false}});
mk('c1','doughnut',D.st,'Per status',false);
mk('c2','bar',D.jn,'Per jenis',true);
mk('c3','line',D.bl,'Per bulan',true);
mk('c4','bar',D.kb,'Per kabupaten/kota',true);
</script>
<?php page_foot('../');
