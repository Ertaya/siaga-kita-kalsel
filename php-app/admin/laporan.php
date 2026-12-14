<?php
require '_auth.php';
$d=db();
$ST=['menunggu','diverifikasi','ditindaklanjuti','selesai'];
if($_SERVER['REQUEST_METHOD']==='POST'){
  csrf_check();
  $id=(int)$_POST['id'];
  if(($_POST['aksi']??'')==='hapus'){
    $s=$d->prepare('SELECT bukti FROM laporan WHERE id=?');$s->execute([$id]);
    if($f=$s->fetchColumn())@unlink(__DIR__.'/../uploads/'.basename($f));
    $d->prepare('DELETE FROM laporan WHERE id=?')->execute([$id]);
  } elseif(in_array($_POST['status'],$ST,true)){
    $d->prepare('UPDATE laporan SET status=?,catatan=? WHERE id=?')->execute([$_POST['status'],trim($_POST['catatan']),$id]);
  }
  header('Location: laporan.php?s='.urlencode($_GET['s']??''));exit;
}
$f=$_GET['s']??'';
$rows=in_array($f,$ST,true)
  ? $d->prepare('SELECT l.*,j.nama jn FROM laporan l JOIN jenis j ON j.id=l.jenis_id WHERE status=? ORDER BY l.id DESC')
  : $d->prepare('SELECT l.*,j.nama jn FROM laporan l JOIN jenis j ON j.id=l.jenis_id WHERE ?=? OR 1 ORDER BY l.id DESC');
in_array($f,$ST,true)?$rows->execute([$f]):$rows->execute(['','']);
page_head('Kelola Laporan Masyarakat','../',true);
?>
<div class="sk-chips">
  <a class="sk-chip <?=$f===''?'active':''?>" href="laporan.php">Semua</a>
  <?php foreach($ST as $s): ?>
    <a class="sk-chip <?=$f===$s?'active':''?>" href="?s=<?=$s?>"><?=ucfirst($s)?></a>
  <?php endforeach; ?>
</div>

<?php foreach($rows as $r): $b=esc($r['bukti']); $vid=str_ends_with($r['bukti'],'.mp4'); ?>
<article class="sk-card" id="r<?=$r['id']?>">
  <div class="sk-section-head" style="margin-bottom:10px;">
    <div>
      <strong>#<?=$r['id']?> <?=esc($r['jn'])?></strong>
      <span style="color:var(--sk-text-subtle);font-size:0.85rem;"> · <?=esc($r['created_at'])?></span>
    </div>
    <span class="sk-badge sk-badge-<?=esc($r['status'])?>"><?=esc($r['status'])?></span>
  </div>
  <p style="margin:0 0 8px;font-size:0.9rem;">
    <strong>Pelapor:</strong> <?=esc($r['nama'])?> (<?=esc($r['telp'])?>) ·
    <strong>Lokasi:</strong> <?=esc($r['lokasi'])?> <?=esc($r['kabupaten'])?> ·
    <a class="sk-link-more" target="_blank" href="https://www.google.com/maps?q=<?=$r['lat']?>,<?=$r['lng']?>">Lihat di Google Maps ↗</a>
  </p>
  <p style="margin:0 0 12px;color:var(--sk-text-muted);"><?=esc($r['deskripsi'])?></p>
  <div style="margin-bottom:14px;">
    <?php if($vid): ?>
      <video src="../uploads/<?=$b?>" controls style="max-width:100%;max-height:260px;border-radius:10px"></video>
    <?php else: ?>
      <img src="../uploads/<?=$b?>" style="max-width:100%;max-height:260px;border-radius:10px;border:1px solid var(--sk-border)">
    <?php endif; ?>
  </div>
  <form method="post">
    <?=csrf_field()?><input type="hidden" name="id" value="<?=$r['id']?>">
    <div class="sk-field-row">
      <div class="sk-field">
        <label class="sk-label">Status Penanganan</label>
        <select class="sk-select" name="status"><?php foreach($ST as $s)echo '<option'.($s==$r['status']?' selected':'').'>'.$s.'</option>';?></select>
      </div>
      <div class="sk-field">
        <label class="sk-label">Catatan Penanganan</label>
        <input class="sk-input" name="catatan" value="<?=esc($r['catatan'])?>" placeholder="Tambahkan catatan tindak lanjut...">
      </div>
    </div>
    <button class="sk-btn sk-btn-sm sk-btn-navy">Simpan Status</button>
    <button class="sk-btn sk-btn-sm sk-btn-crimson" name="aksi" value="hapus" onclick="return confirm('Hapus laporan?')">Hapus</button>
  </form>
</article>
<?php endforeach;
page_foot('../');
