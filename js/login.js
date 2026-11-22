/* =========================================================
   login.js — Handle login staf (Admin/Guru/Kepala) & Siswa
   ========================================================= */

$(function(){

  // =========================================
  // 1. KONFIGURASI REDIRECT
  // =========================================
  const REDIRECT = {
    siswa:  'siswa/dashboard.html',
    guru:   'guru/dashboard.html',
    admin:  'admin/dashboard.html',
    kepala: 'kepala/dashboard.html'
  };

  // =========================================
  // 2. PROSES LOGIN UTAMA
  // =========================================
  function prosesLogin(email, pass, msgEl, formGroupEl, hanyaSiswa){
    email = email.trim().toLowerCase();

    const $err = $(formGroupEl).find('.error-msg').first();

    // Reset error state
    $(formGroupEl).removeClass('invalid');
    $(msgEl).text('').removeClass('bd no bd ok show');

    // Cari user di database
    const user = DB.users().find(u =>
      u.email.toLowerCase() === email && u.pass === pass
    );

    if(!user){
      // Tampilkan error di field (bukan toast)
      $(formGroupEl).addClass('invalid');
      $err.text('Email atau password salah.');
      return;
    }

    // Akun harus aktif (siswa baru berstatus 'pending' sampai diaktifkan admin)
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

    // Validasi Role (Siswa vs Staf)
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

    // Hapus sesi lama
    localStorage.removeItem('pkbm_user');

    // Simpan sesi baru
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
    
    // Redirect setelah 800ms
    setTimeout(()=> {
      window.location.replace(REDIRECT[user.role]);
    }, 800);
  }

  // =========================================
  // 3. TOGGLE PASSWORD (LOGIN STAF)
  // =========================================
  $('#toggle-pass').on('click', function(){
    const $inp = $('#password');
    const isPass = $inp.attr('type') === 'password';
    
    $inp.attr('type', isPass ? 'text' : 'password');
    $('#icon-eye').toggle(!isPass);
    $('#icon-eye-off').toggle(isPass);
  });

  // =========================================
  // 4. TOGGLE PASSWORD (LOGIN SISWA)
  // =========================================
  $('#toggle-pass-siswa').on('click', function(){
    const $inp = $('#password-siswa');
    const isPass = $inp.attr('type') === 'password';
    
    $inp.attr('type', isPass ? 'text' : 'password');
    $('#icon-eye-siswa').toggle(!isPass);
    $('#icon-eye-off-siswa').toggle(isPass);
  });

  // =========================================
  // 5. HILANGKAN ERROR SAAT MENGETIK
  // =========================================
  $('#email, #password').on('input', function(){ 
    $('#group-email').removeClass('invalid'); 
  });

  $('#email-siswa, #password-siswa').on('input', function(){ 
    $('#group-email-siswa').removeClass('invalid'); 
  });

  // =========================================
  // 6. SUBMIT FORM LOGIN STAF
  // =========================================
  $('#form-login').on('submit', function(e){
    e.preventDefault();
    
    const email = $('#email').val().trim();
    const pass = $('#password').val().trim();
    let isValid = true;

    // Validasi Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!email || !emailRegex.test(email)){
      $('#group-email').addClass('invalid');
      $('#err-email').text('Format email tidak valid.');
      isValid = false;
    }

    // Validasi Password
    if(!pass || pass.length < 6){
      $('#group-password').addClass('invalid');
      $('#err-password').text('Password minimal 6 karakter.');
      isValid = false;
    }

    if(!isValid) return;

    // Lanjut proses login staf
    prosesLogin(email, pass, '#login-msg', '#group-email', false);
  });

  // =========================================
  // 7. SUBMIT FORM LOGIN SISWA
  // =========================================
  $('#form-login-siswa').on('submit', function(e){
    e.preventDefault();
    
    const email = $('#email-siswa').val().trim();
    const pass = $('#password-siswa').val().trim();
    let isValid = true;

    // Validasi Email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!email || !emailRegex.test(email)){
      $('#group-email-siswa').addClass('invalid');
      $('#err-email-siswa').text('Format email tidak valid.');
      isValid = false;
    }

    // Validasi Password
    if(!pass || pass.length < 6){
      $('#group-password-siswa').addClass('invalid');
      $('#err-password-siswa').text('Password minimal 6 karakter.');
      isValid = false;
    }

    if(!isValid) return;

    // Lanjut proses login siswa
    prosesLogin(email, pass, '#login-msg-siswa', '#group-email-siswa', true);
  });

});