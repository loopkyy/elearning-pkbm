/* =========================================================
   admin-js/profil.js — Logic halaman profil admin
   ========================================================= */
$(function(){
  if(!$('#form-profil').length && !$('#form-password').length) return;
  const user = requireLogin('admin');
  if(!user) return;

  function isiProfil(){
    const u = getUser();
    if(!u) return;
    if($('#profil-nama').length) $('#profil-nama').val(u.nama);
    if($('#profil-email').length) $('#profil-email').val(u.email);
    if($('#profil-hp').length) $('#profil-hp').val(u.hp || '');

    const userLengkap = DB.users().find(x => x.id === u.id);
    if(userLengkap && $('#pass-current').length){
      $('#pass-current').val(userLengkap.pass);
    }
  }
  isiProfil();

  $(document).on('click', '#btn-toggle-pass', function(){
    const $input = $('#pass-current');
    const type = $input.attr('type');
    if(type === 'password'){
      $input.attr('type', 'text');
      $(this).text('Sembunyikan');
    } else {
      $input.attr('type', 'password');
      $(this).text('Lihat');
    }
  });

  $(document).on('submit', '#form-profil', function(e){
    e.preventDefault();

    const valid = validasiForm([
      { selector:'#profil-nama',  label:'Nama Lengkap',  min:3 },
      { selector:'#profil-email', label:'Email', type:'email' },
      { selector:'#profil-hp',    label:'Nomor HP / WhatsApp', type:'phone', required:false }
    ]);
    if(!valid) return;

    const nama = $('#profil-nama').val().trim();
    const email = $('#profil-email').val().trim().toLowerCase();
    const hp = $('#profil-hp').val().trim();

    const users = DB.users();
    const idx = users.findIndex(u => u.id === user.id);
    if(idx !== -1){
      users[idx].nama = nama;
      users[idx].email = email;
      users[idx].hp = hp;
      DB.saveUsers(users);

      let sesi = getUser();
      sesi.nama = nama;
      sesi.email = email;
      sesi.hp = hp;
      setUser(sesi);
      pasangUser();

      DB.catatLog('Edit profil admin');
      toast('Profil berhasil disimpan!', 'ok');
    }
  });

  $(document).on('submit', '#form-password', function(e){
    e.preventDefault();

    const valid = validasiForm([
      { selector:'#pass-lama',       label:'Password Lama', min:6 },
      { selector:'#pass-baru',       label:'Password Baru', min:6 },
      { selector:'#pass-konfirmasi', label:'Konfirmasi',    min:6 }
    ]);
    if(!valid) return;

    const lama = $('#pass-lama').val().trim();
    const baru = $('#pass-baru').val().trim();
    const konfirmasi = $('#pass-konfirmasi').val().trim();

    if(baru !== konfirmasi){
      toast('Konfirmasi password tidak cocok!', 'no');
      return;
    }

    const users = DB.users();
    const idx = users.findIndex(u => u.id === user.id);
    if(idx === -1){ toast('User tidak ditemukan!', 'no'); return; }

    if(users[idx].pass !== lama){
      toast('Password lama salah!', 'no');
      return;
    }

    users[idx].pass = baru;
    DB.saveUsers(users);

    if($('#pass-current').length) $('#pass-current').val(baru);

    DB.catatLog('Ganti password admin');
    toast('Password berhasil diubah!', 'ok');
    this.reset();
  });
});