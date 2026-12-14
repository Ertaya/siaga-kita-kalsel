<?php
session_start();
const DB_HOST='localhost',DB_NAME='siagakita',DB_USER='root',DB_PASS='';
const KABUPATEN=['Banjarmasin','Banjarbaru','Banjar','Barito Kuala','Tapin','Hulu Sungai Selatan','Hulu Sungai Tengah','Hulu Sungai Utara','Balangan','Tabalong','Tanah Laut','Tanah Bumbu','Kotabaru'];

function db(){
  static $p;
  if(!$p){
    $p=new PDO('mysql:host='.DB_HOST.';dbname='.DB_NAME.';charset=utf8mb4',DB_USER,DB_PASS,[
      PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC
    ]);
  }
  return $p;
}
function esc($s){return htmlspecialchars((string)$s,ENT_QUOTES,'UTF-8');}
function csrf(){if(empty($_SESSION['csrf']))$_SESSION['csrf']=bin2hex(random_bytes(32));return $_SESSION['csrf'];}
function csrf_field(){return '<input type="hidden" name="csrf" value="'.csrf().'">';}
function csrf_check(){if(!hash_equals($_SESSION['csrf']??'',$_POST['csrf']??''))die('Token CSRF tidak valid.');}
function kab_options($sel=''){
  $o='<option value="">-- Pilih Kabupaten/Kota --</option>';
  foreach(KABUPATEN as $k)$o.='<option'.($k===$sel?' selected':'').'>'.esc($k).'</option>';
  return $o;
}
function jenis_options($sel=0){
  $o='';
  foreach(db()->query('SELECT * FROM jenis ORDER BY nama') as $j){
    $o.='<option value="'.$j['id'].'"'.($j['id']==$sel?' selected':'').'>'.esc($j['ikon'].' '.$j['nama']).'</option>';
  }
  return $o;
}
function brand_logo_svg(){
  return '<svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">'
    .'<path d="M20 4V9M9 9.5L12.5 13M31 9.5L27.5 13M4.5 19H9M35.5 19H31" stroke="#C81E25" stroke-width="2.6" stroke-linecap="round"/>'
    .'<path d="M12.5 28V20.5C12.5 16.36 15.86 13 20 13C24.14 13 27.5 16.36 27.5 20.5V28H12.5Z" fill="#DF2027"/>'
    .'<rect x="17.2" y="16.5" width="2.4" height="8" rx="1.2" fill="#FFFFFF" opacity="0.88"/>'
    .'<rect x="9.5" y="28" width="21" height="4.5" rx="2.25" fill="#163C60"/>'
    .'<rect x="7.5" y="32.5" width="25" height="3" rx="1.5" fill="#111827"/></svg>';
}
function page_head($t,$base='',$admin=false,$bodyClass='',$showHeading=true,$narrow=false){
  $cur=basename($_SERVER['SCRIPT_NAME']??'index.php');
  $nav=$admin
    ? ['index.php'=>'Dashboard','bencana.php'=>'Bencana','jenis.php'=>'Simbol','laporan.php'=>'Laporan','statistik.php'=>'Statistik']
    : ['index.php'=>'Peta Bencana','lapor.php'=>'Kirim Laporan','berita.php'=>'Berita Utama','kontak.php'=>'Kontak Darurat','statistik.php'=>'Statistik'];
  echo '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    .'<title>'.esc($t).' - SIAGA KITA</title>'
    .'<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">'
    .'<link rel="stylesheet" href="'.$base.'assets/app.css"></head>'
    .'<body'.($bodyClass?' class="'.esc($bodyClass).'"':'').'>'
    .'<header class="sk-header"><div class="sk-header-inner">'
    .'<a class="sk-brand" href="'.($admin?'index.php':$base.'index.php').'">'.brand_logo_svg().'<span>SIAGA KITA</span>'.($admin?'<span class="sk-brand-badge">Admin BPBD</span>':'').'</a>'
    .'<nav class="sk-nav" id="mainNav">';
  foreach($nav as $u=>$l){
    $act=($cur===$u)?' class="active"':'';
    echo '<a href="'.$u.'"'.$act.'>'.$l.'</a>';
  }
  echo '</nav><div class="sk-header-actions">';
  if($admin){
    echo '<a class="sk-btn-outline" href="../index.php">Peta Publik</a>'
      .'<a class="sk-btn sk-btn-sm sk-btn-crimson" href="logout.php">Keluar</a>';
  } else {
    echo '<a class="sk-btn-outline" href="'.$base.'admin/login.php">Login Admin</a>';
  }
  echo '<button type="button" class="sk-menu-toggle" onclick="document.getElementById(\'mainNav\').classList.toggle(\'open\')" aria-label="Menu">☰</button>'
    .'</div></div></header>'
    .'<main class="'.($narrow?'sk-container-narrow':'sk-container').'">';
  if($showHeading){
    echo '<div class="sk-page-header"><h1 class="sk-page-title">'.esc($t).'</h1></div>';
  }
}
function page_foot($base=''){
  echo '</main><footer class="sk-footer">SIAGA KITA · Sistem Informasi &amp; Pelaporan Bencana Provinsi Kalimantan Selatan</footer>'
    .'<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>'
    .'<script src="'.$base.'assets/app.js"></script></body></html>';
}
function http_get($url,$cache,$ttl){
  $f=__DIR__.'/cache/'.$cache;
  if(is_file($f)&&time()-filemtime($f)<$ttl)return file_get_contents($f);
  $c=curl_init($url);
  curl_setopt_array($c,[CURLOPT_RETURNTRANSFER=>1,CURLOPT_TIMEOUT=>8,CURLOPT_FOLLOWLOCATION=>1,CURLOPT_USERAGENT=>'SiagaKita/1.0']);
  $r=curl_exec($c);$ok=$r!==false&&curl_getinfo($c,CURLINFO_HTTP_CODE)==200;curl_close($c);
  if($ok){file_put_contents($f,$r);return $r;}
  return is_file($f)?file_get_contents($f):null;
}
