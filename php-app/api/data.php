<?php
require __DIR__.'/../config.php';
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');
$b=db()->query("SELECT b.id,b.judul,b.lokasi,b.kabupaten,b.lat,b.lng,b.radius_km,b.tingkat,b.deskripsi,j.nama,j.ikon,j.warna FROM bencana b JOIN jenis j ON j.id=b.jenis_id WHERE b.aktif=1 ORDER BY b.created_at DESC")->fetchAll();
$l=db()->query("SELECT l.id,l.lokasi,l.lat,l.lng,l.deskripsi,l.status,j.nama AS nama_jenis,j.ikon FROM laporan l JOIN jenis j ON j.id=l.jenis_id WHERE l.status IN('diverifikasi','ditindaklanjuti') AND l.created_at>=NOW()-INTERVAL 3 DAY")->fetchAll();
foreach($b as &$r){$r['lat']=(float)$r['lat'];$r['lng']=(float)$r['lng'];$r['radius_km']=(float)$r['radius_km'];}
foreach($l as &$r){$r['lat']=(float)$r['lat'];$r['lng']=(float)$r['lng'];}
echo json_encode(['bencana'=>$b,'laporan'=>$l],JSON_UNESCAPED_UNICODE);
