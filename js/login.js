/* =========================================================
   login.js — Handle 2 form login:
   - #form-login       (index.html — admin/guru/kepala)
   - #form-login-siswa (login-siswa.html — siswa)
   ========================================================= */

$(function(){

  const REDIRECT = {
    siswa:  'siswa/dashboard.html',
    guru:   'guru/dashboard.html',
    admin:  'admin/dashboard.html',
    kepala: 'kepala/dashboard.html'
  };

  function prosesLogin(email, pass, msgEl, hanyaSiswa){
    email = email.trim().toLowerCase();

    const user = DB.users().find(u =>
      u.email.toLowerCase() === email && u.pass === pass
    );

    if(!user){
      $(msgEl).text('Email atau password salah.').addClass('show');
      toast('Login gagal', 'no');
      return;
    }

    if(hanyaSiswa && user.role !== 'siswa'){
      $(msgEl).text('Akun ini bukan akun siswa. Gunakan halaman login staf.').addClass('show');
      toast('Bukan akun siswa', 'warn');
      return;
    }

    if(!hanyaSiswa && user.role === 'siswa'){
      $(msgEl).text('Akun siswa tidak bisa login di sini. Gunakan halaman login siswa.').addClass('show');
      toast('Gunakan login siswa', 'warn');
      setTimeout(()=> window.location.href = 'login-siswa.html', 1200);
      return;
    }

    const sesi = {
      id: user.id, role: user.role, nama: user.nama,
      email: user.email, avatar: user.avatar,
      kelas: user.kelas, mapel: user.mapel
    };
    setUser(sesi);

    toast('Selamat datang, ' + user.nama.split(' ')[0] + '!', 'ok');
    setTimeout(()=> window.location.href = REDIRECT[user.role], 600);
  }

  $('#form-login').on('submit', function(e){
    e.preventDefault();
    prosesLogin($('#email').val(), $('#password').val(), '#login-msg', false);
  });

  $('#form-login-siswa').on('submit', function(e){
    e.preventDefault();
    prosesLogin($('#email-siswa').val(), $('#password-siswa').val(), '#login-msg-siswa', true);
  });

  $('.akun-demo').on('click', function(){
    $('#email').val($(this).data('email'));
    $('#password').val($(this).data('pass'));
    toast('Akun demo terisi. Klik "Masuk".', 'info');
  });

  $('.akun-demo-siswa').on('click', function(){
    $('#email-siswa').val($(this).data('email'));
    $('#password-siswa').val($(this).data('pass'));
    toast('Akun demo terisi. Klik "Masuk".', 'info');
  });

});