<?php
require __DIR__.'/../config.php';
$err='';
$pdo=db();
if(!$pdo->query('SELECT COUNT(*) FROM admin')->fetchColumn()){
  $pdo->prepare('INSERT INTO admin(username,password) VALUES(?,?)')->execute(['admin',password_hash('admin123',PASSWORD_BCRYPT)]);
}
if($_SERVER['REQUEST_METHOD']==='POST'){
  csrf_check();
  $s=$pdo->prepare('SELECT * FROM admin WHERE username=?');
  $s->execute([$_POST['username']??'']);
  $u=$s->fetch();
  if($u&&password_verify($_POST['password']??'',$u['password'])){
    session_regenerate_id(true);
    $_SESSION['admin']=$u['id'];
    header('Location: index.php');
    exit;
  }
  $err='Username atau password salah.';
}
page_head('Login Admin','../',false,'',false,true);
?>
<div style="max-width:440px;margin:28px auto 0;">
  <?php if($err)echo '<div class="sk-alert sk-alert-err">'.esc($err).'</div>'; ?>
  <form class="sk-card" method="post">
    <?=csrf_field()?>
    <div style="text-align:center;margin-bottom:20px;">
      <?=brand_logo_svg()?>
      <h1 style="margin:8px 0 4px;font-size:1.5rem;font-weight:800;">Login Admin BPBD</h1>
      <p style="margin:0;font-size:0.88rem;color:var(--sk-text-muted);">Masuk untuk mengelola data bencana dan laporan masyarakat.</p>
    </div>
    <div class="sk-field">
      <label class="sk-label">Username</label>
      <input class="sk-input" name="username" required>
    </div>
    <div class="sk-field">
      <label class="sk-label">Password</label>
      <input class="sk-input" type="password" name="password" required>
    </div>
    <button class="sk-btn sk-btn-navy sk-btn-full">Masuk ke Dashboard</button>
  </form>
</div>
<?php page_foot('../');
