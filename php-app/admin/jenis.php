<?php
require '_auth.php';
$d=db();$err='';
if($_SERVER['REQUEST_METHOD']==='POST'){
  csrf_check();
  $id=(int)($_POST['id']??0);
  if(($_POST['aksi']??'')==='hapus'){
    try{$d->prepare('DELETE FROM jenis WHERE id=?')->execute([$id]);}
    catch(PDOException $x){$err='Jenis masih dipakai data bencana/laporan.';}
  } else {
    $w=preg_match('/^#[0-9a-fA-F]{6}$/',$_POST['warna'])?$_POST['warna']:'#C81E25';
    $v=[trim($_POST['nama']),trim($_POST['ikon']),$w];
    if($id)$d->prepare('UPDATE jenis SET nama=?,ikon=?,warna=? WHERE id=?')->execute([...$v,$id]);
    else $d->prepare('INSERT INTO jenis(nama,ikon,warna) VALUES(?,?,?)')->execute($v);
  }
  if(!$err){header('Location: jenis.php');exit;}
}
page_head('Simbol & Jenis Bencana','../',true);
if($err)echo '<div class="sk-alert sk-alert-err">'.esc($err).'</div>';
?>
<section class="sk-card">
  <div class="sk-table-wrap">
    <table class="sk-table">
      <thead><tr><th>Simbol</th><th>Nama Jenis Bencana</th><th>Warna</th><th>Aksi</th></tr></thead>
      <tbody>
        <?php foreach($d->query('SELECT * FROM jenis ORDER BY id') as $r): ?>
        <tr>
          <form method="post"><?=csrf_field()?><input type="hidden" name="id" value="<?=$r['id']?>">
            <td style="width:90px"><input class="sk-input" name="ikon" value="<?=esc($r['ikon'])?>" style="text-align:center"></td>
            <td><input class="sk-input" name="nama" value="<?=esc($r['nama'])?>"></td>
            <td style="width:90px"><input type="color" name="warna" value="<?=esc($r['warna'])?>" style="width:52px;height:40px;border:1px solid var(--sk-border);border-radius:8px;cursor:pointer"></td>
            <td style="white-space:nowrap">
              <button class="sk-btn sk-btn-sm sk-btn-navy">Simpan</button>
              <button class="sk-btn sk-btn-sm sk-btn-crimson" name="aksi" value="hapus" onclick="return confirm('Hapus?')">Hapus</button>
            </td>
          </form>
        </tr>
        <?php endforeach; ?>
        <tr>
          <form method="post"><?=csrf_field()?>
            <td><input class="sk-input" name="ikon" placeholder="🌊" required style="text-align:center"></td>
            <td><input class="sk-input" name="nama" placeholder="Nama jenis bencana baru" required></td>
            <td><input type="color" name="warna" value="#C81E25" style="width:52px;height:40px;border:1px solid var(--sk-border);border-radius:8px;cursor:pointer"></td>
            <td><button class="sk-btn sk-btn-sm sk-btn-crimson">+ Tambah</button></td>
          </form>
        </tr>
      </tbody>
    </table>
  </div>
</section>
<?php page_foot('../');
