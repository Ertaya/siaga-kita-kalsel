<?php
require '_auth.php';
$d=db();
if($_SERVER['REQUEST_METHOD']==='POST'){
  csrf_check();
  $a=$_POST['aksi']??'';$id=(int)($_POST['id']??0);
  if($a==='hapus')$d->prepare('DELETE FROM bencana WHERE id=?')->execute([$id]);
  elseif($a==='toggle')$d->prepare('UPDATE bencana SET aktif=1-aktif WHERE id=?')->execute([$id]);
  elseif($a==='simpan'&&is_numeric($_POST['lat']??'')&&is_numeric($_POST['lng']??'')){
    $t=in_array($_POST['tingkat'],['waspada','siaga','awas'])?$_POST['tingkat']:'waspada';
    $kab=in_array($_POST['kabupaten'],KABUPATEN,true)?$_POST['kabupaten']:null;
    $v=[(int)$_POST['jenis_id'],trim($_POST['judul']),trim($_POST['lokasi']),$kab,$_POST['lat'],$_POST['lng'],(float)$_POST['radius_km'],$t,trim($_POST['deskripsi'])];
    if($id)$d->prepare('UPDATE bencana SET jenis_id=?,judul=?,lokasi=?,kabupaten=?,lat=?,lng=?,radius_km=?,tingkat=?,deskripsi=? WHERE id=?')->execute([...$v,$id]);
    else $d->prepare('INSERT INTO bencana(jenis_id,judul,lokasi,kabupaten,lat,lng,radius_km,tingkat,deskripsi) VALUES(?,?,?,?,?,?,?,?,?)')->execute($v);
  }
  header('Location: bencana.php');exit;
}
$e=['id'=>0,'jenis_id'=>0,'judul'=>'','lokasi'=>'','kabupaten'=>'','lat'=>'','lng'=>'','radius_km'=>2,'tingkat'=>'waspada','deskripsi'=>''];
if(isset($_GET['edit'])){$s=$d->prepare('SELECT * FROM bencana WHERE id=?');$s->execute([(int)$_GET['edit']]);$e=$s->fetch()?:$e;}
page_head('Kelola Data Bencana','../',true);
?>
<form class="sk-card" method="post">
  <?=csrf_field()?><input type="hidden" name="aksi" value="simpan"><input type="hidden" name="id" value="<?=$e['id']?>">
  <h2 style="margin:0 0 16px;font-size:1.15rem;"><?=$e['id']?'Ubah Data Bencana':'Tambah Titik Bencana Baru'?></h2>
  <div class="sk-field-row">
    <div class="sk-field"><label class="sk-label">Jenis Bencana</label><select class="sk-select" name="jenis_id"><?=jenis_options($e['jenis_id'])?></select></div>
    <div class="sk-field"><label class="sk-label">Judul Kejadian</label><input class="sk-input" name="judul" required value="<?=esc($e['judul'])?>"></div>
  </div>
  <div class="sk-field-row">
    <div class="sk-field"><label class="sk-label">Kabupaten/Kota</label><select class="sk-select" name="kabupaten"><?=kab_options($e['kabupaten'])?></select></div>
    <div class="sk-field"><label class="sk-label">Lokasi Detail</label><input class="sk-input" name="lokasi" value="<?=esc($e['lokasi'])?>"></div>
  </div>
  <div class="sk-field-row">
    <div class="sk-field"><label class="sk-label">Radius Dampak (km)</label><input class="sk-input" name="radius_km" type="number" step="0.1" min="0.1" value="<?=esc($e['radius_km'])?>"></div>
    <div class="sk-field"><label class="sk-label">Tingkat Siaga</label><select class="sk-select" name="tingkat"><?php foreach(['waspada','siaga','awas'] as $t)echo '<option'.($t==$e['tingkat']?' selected':'').'>'.$t.'</option>';?></select></div>
  </div>
  <div class="sk-field"><label class="sk-label">Deskripsi</label><textarea class="sk-textarea" name="deskripsi" rows="3"><?=esc($e['deskripsi'])?></textarea></div>
  <div class="sk-field">
    <label class="sk-label">Titik Lokasi (Klik Peta)</label>
    <div class="sk-pick-map-wrap"><div class="sk-pinpoint-tag" id="pinLabel">Pinpoint Lokasi</div><div id="pm" class="sk-map-sm"></div></div>
    <input type="hidden" id="lat" name="lat" value="<?=esc($e['lat'])?>"><input type="hidden" id="lng" name="lng" value="<?=esc($e['lng'])?>">
  </div>
  <button class="sk-btn sk-btn-navy">Simpan Data Bencana</button>
</form>

<section class="sk-card">
  <div class="sk-table-wrap">
    <table class="sk-table">
      <thead><tr><th>Jenis</th><th>Judul</th><th>Tingkat</th><th>Aktif</th><th>Aksi</th></tr></thead>
      <tbody>
        <?php foreach($d->query('SELECT b.*,j.ikon FROM bencana b JOIN jenis j ON j.id=b.jenis_id ORDER BY b.id DESC') as $r): ?>
        <tr>
          <td style="font-size:1.3rem"><?=esc($r['ikon'])?></td>
          <td><strong><?=esc($r['judul'])?></strong></td>
          <td><span class="sk-badge sk-badge-<?=esc($r['tingkat'])?>"><?=esc($r['tingkat'])?></span></td>
          <td><span class="sk-badge <?=$r['aktif']?'sk-badge-selesai':'sk-badge-menunggu'?>"><?=$r['aktif']?'Ya':'Tidak'?></span></td>
          <td style="display:flex;gap:6px;flex-wrap:wrap;">
            <a class="sk-btn sk-btn-sm sk-btn-navy" href="?edit=<?=$r['id']?>">Ubah</a>
            <form method="post" style="display:inline"><?=csrf_field()?><input type="hidden" name="aksi" value="toggle"><input type="hidden" name="id" value="<?=$r['id']?>"><button class="sk-btn sk-btn-sm sk-btn-ghost">Aktif/Nonaktif</button></form>
            <form method="post" style="display:inline" onsubmit="return confirm('Hapus?')"><?=csrf_field()?><input type="hidden" name="aksi" value="hapus"><input type="hidden" name="id" value="<?=$r['id']?>"><button class="sk-btn sk-btn-sm sk-btn-crimson">Hapus</button></form>
          </td>
        </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</section>
<?php page_foot('../');?><script>pickMap('pm','lat','lng')</script>
