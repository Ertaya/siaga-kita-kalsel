<?php
require 'config.php';
$err='';$ok='';
if($_SERVER['REQUEST_METHOD']==='POST'){
  csrf_check();
  $nama=trim($_POST['nama']??'');
  $telp=trim($_POST['telp']??'');
  $jid=(int)($_POST['jenis_id']??0);
  $lok=trim($_POST['lokasi']??'');
  $kab=$_POST['kabupaten']??'';
  $des=trim($_POST['deskripsi']??'');
  $lat=$_POST['lat']??'';
  $lng=$_POST['lng']??'';
  $f=$_FILES['bukti']??null;
  if(!$nama||!preg_match('/^[0-9+\- ]{6,20}$/',$telp)||!$jid||!$des)$err='Lengkapi semua isian dengan benar.';
  elseif(!is_numeric($lat)||!is_numeric($lng))$err='Tandai titik lokasi pada peta.';
  elseif($kab!==''&&!in_array($kab,KABUPATEN,true))$err='Kabupaten tidak valid.';
  elseif(!$f||$f['error']!==UPLOAD_ERR_OK||$f['size']>8*1024*1024)$err='Bukti wajib diunggah (maksimal 8 MB).';
  else{
    $mime=(new finfo(FILEINFO_MIME_TYPE))->file($f['tmp_name']);
    $ext=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp','video/mp4'=>'mp4'][$mime]??null;
    if(!$ext)$err='Format bukti tidak valid (JPG/PNG/WEBP/MP4).';
    else{
      $n=bin2hex(random_bytes(16)).'.'.$ext;
      move_uploaded_file($f['tmp_name'],__DIR__.'/uploads/'.$n);
      db()->prepare('INSERT INTO laporan(nama,telp,jenis_id,lokasi,kabupaten,lat,lng,deskripsi,bukti) VALUES(?,?,?,?,?,?,?,?,?)')
        ->execute([$nama,$telp,$jid,$lok,$kab,$lat,$lng,$des,$n]);
      $ok='Laporan terkirim dan berstatus menunggu verifikasi.';
    }
  }
}
page_head('Form Pelaporan Bencana','',false,'',true,true);
if($err)echo '<div class="sk-alert sk-alert-err">'.esc($err).'</div>';
if($ok)echo '<div class="sk-alert sk-alert-ok">'.esc($ok).'</div>';
?>
<form class="sk-wizard-card" method="post" enctype="multipart/form-data">
  <?=csrf_field()?>
  <div class="sk-progress-track"><div class="sk-progress-fill" id="progressFill" style="width:33.33%"></div></div>
  <div class="sk-wizard-body">
    <div class="sk-step-header">
      <h2 class="sk-step-title" id="stepTitle">1/3: Lokasi</h2>
      <div class="sk-step-pills">
        <button type="button" class="sk-step-pill active" data-go="1">1. Lokasi</button>
        <button type="button" class="sk-step-pill" data-go="2">2. Bukti</button>
        <button type="button" class="sk-step-pill" data-go="3">3. Pelapor</button>
      </div>
    </div>

    <div class="wizard-step" data-step="1">
      <div class="sk-pick-map-wrap">
        <div class="sk-pinpoint-tag" id="pinLabel">Pinpoint Lokasi</div>
        <div id="pm" class="sk-map-sm"></div>
        <button type="button" class="sk-gps-btn" id="lokasiSaya">📍 Lokasi Saya</button>
      </div>
      <input type="hidden" name="lat" id="lat" value="<?=esc($_POST['lat']??'')?>">
      <input type="hidden" name="lng" id="lng" value="<?=esc($_POST['lng']??'')?>">

      <div class="sk-field">
        <label class="sk-label">Jenis Bencana</label>
        <select class="sk-select" name="jenis_id"><?=jenis_options((int)($_POST['jenis_id']??0))?></select>
      </div>
      <div class="sk-field-row">
        <div class="sk-field">
          <label class="sk-label">Kabupaten/Kota</label>
          <select class="sk-select" name="kabupaten"><?=kab_options($_POST['kabupaten']??'')?></select>
        </div>
        <div class="sk-field">
          <label class="sk-label">Alamat / Patokan</label>
          <input class="sk-input" name="lokasi" maxlength="150" value="<?=esc($_POST['lokasi']??'')?>" placeholder="Contoh: Jl. Veteran KM 4">
        </div>
      </div>
      <div class="sk-field">
        <label class="sk-label">Deskripsi Kejadian</label>
        <textarea class="sk-textarea" name="deskripsi" rows="4" required placeholder="Jelaskan kondisi lapangan saat ini..."><?=esc($_POST['deskripsi']??'')?></textarea>
      </div>
      <label class="sk-dropzone" for="buktiInput">
        <span class="sk-dropzone-title" id="fileLabel1">⬆ Unggah Bukti Foto/Video</span>
        <span class="sk-dropzone-hint">JPG, PNG, WEBP, atau MP4 · Maksimal 8 MB</span>
      </label>
      <input type="file" id="buktiInput" name="bukti" accept="image/jpeg,image/png,image/webp,video/mp4" required hidden>
      <button type="button" class="sk-btn sk-btn-navy sk-btn-full" data-go="2">Lanjut Ke Bukti →</button>
    </div>

    <div class="wizard-step" data-step="2" style="display:none">
      <label class="sk-dropzone" for="buktiInput" style="padding:30px 18px">
        <span class="sk-dropzone-title" id="fileLabel2">Pilih Foto / Video Bukti Kejadian</span>
        <span class="sk-dropzone-hint">Wajib diunggah · Maksimal 8 MB</span>
      </label>
      <div id="mediaPrev" style="margin-bottom:16px"></div>
      <div class="sk-field-row">
        <button type="button" class="sk-btn sk-btn-ghost" data-go="1">← Kembali</button>
        <button type="button" class="sk-btn sk-btn-navy" data-go="3">Lanjut Ke Data Pelapor →</button>
      </div>
    </div>

    <div class="wizard-step" data-step="3" style="display:none">
      <div class="sk-field-row">
        <div class="sk-field">
          <label class="sk-label">Nama Lengkap</label>
          <input class="sk-input" name="nama" required maxlength="80" value="<?=esc($_POST['nama']??'')?>">
        </div>
        <div class="sk-field">
          <label class="sk-label">Nomor HP / WhatsApp</label>
          <input class="sk-input" name="telp" required maxlength="20" inputmode="tel" value="<?=esc($_POST['telp']??'')?>">
        </div>
      </div>
      <div class="sk-field-row">
        <button type="button" class="sk-btn sk-btn-ghost" data-go="2">← Kembali</button>
        <button type="submit" class="sk-btn sk-btn-crimson">🚨 Kirim Laporan Bencana</button>
      </div>
    </div>
  </div>
</form>

<section class="sk-tips-box">
  <h3>Tips Laporan Efektif</h3>
  <ul>
    <li>Tandai titik lokasi seakurat mungkin di peta atau gunakan tombol <strong>Lokasi Saya</strong>.</li>
    <li>Unggah foto atau video singkat yang memperlihatkan kondisi sekitar dengan jelas.</li>
    <li>Cantumkan nomor HP aktif agar tim BPBD dapat melakukan konfirmasi cepat.</li>
  </ul>
</section>
<?php page_foot();?>
<script>
pickMap('pm','lat','lng');
const titles={1:'1/3: Lokasi',2:'2/3: Bukti Foto/Video',3:'3/3: Data Pelapor'};
function go(n){
  document.querySelectorAll('.wizard-step').forEach(e=>e.style.display=+e.dataset.step===n?'block':'none');
  document.getElementById('stepTitle').textContent=titles[n];
  document.getElementById('progressFill').style.width=(n/3*100)+'%';
  document.querySelectorAll('.sk-step-pill').forEach(p=>{const s=+p.dataset.go;p.classList.toggle('active',s===n);p.classList.toggle('done',s<n);});
  if(n===1&&window.__pickMapInstance)setTimeout(()=>window.__pickMapInstance.invalidateSize(),60);
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
document.getElementById('buktiInput').onchange=function(){
  const f=this.files[0];if(!f)return;
  const txt='✓ '+f.name;
  document.getElementById('fileLabel1').textContent=txt;
  document.getElementById('fileLabel2').textContent=txt;
  const u=URL.createObjectURL(f);
  document.getElementById('mediaPrev').innerHTML=f.type.startsWith('video/')
    ? `<video src="${u}" controls style="width:100%;max-height:240px;border-radius:10px"></video>`
    : `<img src="${u}" style="width:100%;max-height:240px;object-fit:cover;border-radius:10px">`;
};
</script>
