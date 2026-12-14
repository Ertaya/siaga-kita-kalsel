# SIAGA KITA (PHP 8 + MySQL)
1. Impor `database.sql` (phpMyAdmin / `mysql < database.sql`).
2. Ubah kredensial DB di `config.php`.
3. Pastikan `uploads/` dan `cache/` dapat ditulis server; ekstensi PHP: pdo_mysql, curl, fileinfo, simplexml.
4. Buka `/` (publik) dan `/admin/` — login awal **admin / admin123** (SEGERA diganti).
5. Isi kontak BPBD/pemadam/puskesmas 13 kabupaten/kota pada tabel `kontak` setelah diverifikasi.
Uploads memakai `.htaccess` (Apache); untuk Nginx nonaktifkan eksekusi PHP di `uploads/` lewat konfigurasi server.
