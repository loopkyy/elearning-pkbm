// login.js: proses login staf dan siswa, keduanya lewat fungsi prosesLogin
$(function(){

  const REDIRECT = {
    siswa:  'siswa/dashboard.html',
    guru:   'guru/dashboard.html',
    admin:  'admin/dashboard.html',
    kepala: 'kepala/dashboard.html'
  };

  // hanyaSiswa = true dipakai di login-siswa.html. akun siswa ga boleh masuk lewat form staf, begitu juga sebaliknya
/* komentar: fungsi prosesLogin */
  function prosesLogin(email, pass, msgEl, formGroupEl, hanyaSiswa){
    email = email.trim().toLowerCase();

    const $err = $(formGroupEl).find('.error-msg').first();

    $(formGroupEl).removeClass('invalid');
    $(msgEl).text('').removeClass('bd no bd ok show');

    // email dan password langsung dicocokkan ke data di localStorage
    const user = DB.users().find(u =>
      u.email.toLowerCase() === email && u.pass === pass
    );

    if(!user){
      $(formGroupEl).addClass('invalid');
      $err.text('Email atau password salah.');
      return;
    }

    // akun baru berstatus pending sampai admin mengaktifkan
    if(user.status === 'pending'){
      $(formGroupEl).addClass('invalid');
      $err.text('Akun Anda belum diaktifkan admin PKBM.');
      return;
    }
    if(user.status === 'nonaktif'){
      $(formGroupEl).addClass('invalid');
      $err.text('Akun Anda dinonaktifkan. Hubungi admin PKBM.');
      return;
    }

    if(hanyaSiswa && user.role !== 'siswa'){
      $(formGroupEl).addClass('invalid');
      $err.text('Akun ini bukan akun siswa.');
      return;
    }

    if(!hanyaSiswa && user.role === 'siswa'){
      $(formGroupEl).addClass('invalid');
      $err.text('Akun siswa tidak bisa login di sini.');
      setTimeout(()=> window.location.href = 'login-siswa.html', 1500);
      return;
    }

    localStorage.removeItem('pkbm_user');

    // yang disimpan ke sesi cuma data yang dibutuhkan antar halaman, password ga ikut
    const sesi = {
      id: user.id,
      role: user.role,
      nama: user.nama,
      email: user.email,
      avatar: user.avatar,
      kelas: user.kelas,
      mapel: user.mapel,
      mengajar: user.mengajar || [],
      hp: user.hp || ''
    };
    setUser(sesi);

    toast('Selamat datang, ' + user.nama.split(' ')[0] + '!', 'ok');
    
    // pakai replace biar tombol back ga balik ke halaman login
    setTimeout(()=> {
      window.location.replace(REDIRECT[user.role]);
    }, 800);
  }

  $('#toggle-pass').on('click', function(){
    const $inp = $('#password');
    const isPass = $inp.attr('type') === 'password';
    
    $inp.attr('type', isPass ? 'text' : 'password');
    $('#icon-eye').toggle(!isPass);
    $('#icon-eye-off').toggle(isPass);
  });

  $('#toggle-pass-siswa').on('click', function(){
    const $inp = $('#password-siswa');
    const isPass = $inp.attr('type') === 'password';
    
    $inp.attr('type', isPass ? 'text' : 'password');
    $('#icon-eye-siswa').toggle(!isPass);
    $('#icon-eye-off-siswa').toggle(isPass);
  });

  $('#email, #password').on('input', function(){ 
    $('#group-email').removeClass('invalid'); 
  });

  $('#email-siswa, #password-siswa').on('input', function(){ 
    $('#group-email-siswa').removeClass('invalid'); 
  });

  // cek format email dan panjang password dulu sebelum dicocokkan ke data
  $('#form-login').on('submit', function(e){
    e.preventDefault();
    
    const email = $('#email').val().trim();
    const pass = $('#password').val().trim();
    let isValid = true;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!email || !emailRegex.test(email)){
      $('#group-email').addClass('invalid');
      $('#err-email').text('Format email tidak valid.');
      isValid = false;
    }

    if(!pass || pass.length < 6){
      $('#group-password').addClass('invalid');
      $('#err-password').text('Password minimal 6 karakter.');
      isValid = false;
    }

    if(!isValid) return;

    prosesLogin(email, pass, '#login-msg', '#group-email', false);
  });

  $('#form-login-siswa').on('submit', function(e){
    e.preventDefault();
    
    const email = $('#email-siswa').val().trim();
    const pass = $('#password-siswa').val().trim();
    let isValid = true;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!email || !emailRegex.test(email)){
      $('#group-email-siswa').addClass('invalid');
      $('#err-email-siswa').text('Format email tidak valid.');
      isValid = false;
    }

    if(!pass || pass.length < 6){
      $('#group-password-siswa').addClass('invalid');
      $('#err-password-siswa').text('Password minimal 6 karakter.');
      isValid = false;
    }

    if(!isValid) return;

    prosesLogin(email, pass, '#login-msg-siswa', '#group-email-siswa', true);
  });

});
