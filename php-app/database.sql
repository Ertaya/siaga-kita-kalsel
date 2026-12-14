CREATE DATABASE IF NOT EXISTS siagakita CHARACTER SET utf8mb4;
USE siagakita;
CREATE TABLE admin(id INT AUTO_INCREMENT PRIMARY KEY,username VARCHAR(50) UNIQUE NOT NULL,password VARCHAR(255) NOT NULL);
CREATE TABLE jenis(id INT AUTO_INCREMENT PRIMARY KEY,nama VARCHAR(60) NOT NULL,ikon VARCHAR(16) NOT NULL,warna VARCHAR(9) NOT NULL DEFAULT '#C81E25');
CREATE TABLE bencana(id INT AUTO_INCREMENT PRIMARY KEY,jenis_id INT NOT NULL,judul VARCHAR(150) NOT NULL,lokasi VARCHAR(150),kabupaten VARCHAR(50),lat DOUBLE NOT NULL,lng DOUBLE NOT NULL,radius_km DOUBLE DEFAULT 2,tingkat ENUM('waspada','siaga','awas') DEFAULT 'waspada',deskripsi TEXT,aktif TINYINT(1) DEFAULT 1,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(jenis_id) REFERENCES jenis(id));
CREATE TABLE laporan(id INT AUTO_INCREMENT PRIMARY KEY,nama VARCHAR(80) NOT NULL,telp VARCHAR(20) NOT NULL,jenis_id INT NOT NULL,lokasi VARCHAR(150),kabupaten VARCHAR(50),lat DOUBLE NOT NULL,lng DOUBLE NOT NULL,deskripsi TEXT,bukti VARCHAR(100) NOT NULL,status ENUM('menunggu','diverifikasi','ditindaklanjuti','selesai') DEFAULT 'menunggu',catatan TEXT,created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(jenis_id) REFERENCES jenis(id));
CREATE TABLE kontak(id INT AUTO_INCREMENT PRIMARY KEY,nama VARCHAR(100) NOT NULL,nomor VARCHAR(20) NOT NULL,keterangan VARCHAR(150));
INSERT INTO jenis(nama,ikon,warna) VALUES('Banjir','🌊','#163C60'),('Banjir Rob','🌀','#0284C7'),('Karhutla','🔥','#C81E25'),('Tanah Longsor','⛰️','#0C7A43'),('Angin Puting Beliung','🌪️','#D97706'),('Abrasi','🏖️','#64748B');
INSERT INTO kontak(nama,nomor,keterangan) VALUES
('BPBD Prov. Kalsel','0511-4777112','Pusdalops BPBD Provinsi Kalimantan Selatan (verifikasi nomor resmi)'),
('SAR Banjarmasin','0511-4707115','Kantor Pencarian dan Pertolongan Basarnas Banjarmasin'),
('Dinas Kesehatan','0511-3355118','Layanan PSC / Ambulans Dinas Kesehatan Prov. Kalsel'),
('Darurat Terpadu','112','Layanan darurat terpadu bebas pulsa'),
('BNPB','117','Badan Nasional Penanggulangan Bencana'),
('Basarnas','115','Pencarian dan pertolongan'),
('Ambulans','118','Layanan ambulans gawat darurat'),
('Pemadam Kebakaran','113','Kebakaran dan penyelamatan'),
('Polisi','110','Kepolisian');
