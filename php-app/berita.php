<?php
require 'config.php';
page_head('Informasi & Berita Terkini');
$g = json_decode(http_get('https://data.bmkg.go.id/DataMKG/TEWS/gempaterkini.json','gempa.json',120)??'',true)['Infogempa']['gempa']??[];
?>
<section class="sk-card sk-bmkg-card">
  <div class="sk-section-head">
    <div>
      <h2 style="margin:0;font-size:1.18rem;">Gempa Terkini (BMKG) – Wilayah Kalimantan</h2>
      <small style="color:var(--sk-text-subtle)">Diperbarui otomatis setiap 2 menit dari layanan TEWS BMKG</small>
    </div>
    <span class="sk-badge sk-badge-red">Live BMKG</span>
  </div>
  <div class="sk-table-wrap">
    <table class="sk-table tabular">
      <thead><tr><th>Waktu</th><th>Magnitudo</th><th>Wilayah</th><th>Kedalaman</th></tr></thead>
      <tbody>
        <?php $n=0; foreach($g as $e): if(stripos($e['Wilayah'],'Kalimantan')!==false||stripos($e['Wilayah'],'Borneo')!==false): $n++; ?>
          <tr>
            <td><?=esc($e['Tanggal'].' '.$e['Jam'])?></td>
            <td><span class="sk-badge sk-badge-siaga">M <?=esc($e['Magnitude'])?></span></td>
            <td><strong><?=esc($e['Wilayah'])?></strong></td>
            <td><?=esc($e['Kedalaman'])?></td>
          </tr>
        <?php endif; endforeach; if(!$n): ?>
          <tr><td colspan="4">Tidak ada gempa terbaru di wilayah Kalimantan.</td></tr>
        <?php endif; ?>
      </tbody>
    </table>
  </div>
</section>

<?php
$q = urlencode('(banjir OR karhutla OR longsor OR "puting beliung") "Kalimantan Selatan"');
$x = http_get("https://news.google.com/rss/search?q=$q&hl=id&gl=ID&ceid=ID:id",'berita.xml',600);
$items = [];
if($x && ($s=@simplexml_load_string($x))){
  foreach($s->channel->item as $i){
    $items[]=['t'=>(string)$i->title,'l'=>(string)$i->link,'d'=>strtotime((string)$i->pubDate),'s'=>(string)$i->source];
  }
}
usort($items,fn($a,$b)=>$b['d']<=>$a['d']);
?>
<div class="sk-section-head"><h2>Berita Bencana Kalimantan Selatan</h2></div>
<?php if(!$items): ?>
  <div class="sk-alert sk-alert-err">Berita belum dapat dimuat saat ini.</div>
<?php else: ?>
  <section class="sk-news-grid">
    <?php foreach(array_slice($items,0,20) as $i): ?>
      <article class="sk-news-card">
        <div>
          <div style="font-size:0.78rem;color:var(--sk-text-subtle);margin-bottom:6px;"><?=date('d M Y H:i',$i['d'])?> · <strong><?=esc($i['s'])?></strong></div>
          <h3><a href="<?=esc($i['l'])?>" target="_blank" rel="noopener noreferrer"><?=esc($i['t'])?></a></h3>
        </div>
        <div style="padding-top:10px;border-top:1px solid #F1F3F6;">
          <a class="sk-link-more" href="<?=esc($i['l'])?>" target="_blank" rel="noopener noreferrer">Baca selengkapnya ↗</a>
        </div>
      </article>
    <?php endforeach; ?>
  </section>
<?php endif;
page_foot();
