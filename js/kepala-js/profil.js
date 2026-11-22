/* =========================================================
   kepala-js/profil.js — Logic halaman profil kepala
   ========================================================= */
$(function(){
  if(!$('#profil-nama').length) return;
  const user = requireLogin('kepala');
  if(!user) return;

  $('#profil-nama').val(user.nama);
  $('#profil-email').val(user.email);
  $('#profil-hp').val(user.hp || '');

  const lengkap = DB.users().find(u => u.id === user.id);
  if(lengkap && $('#pass-current').length) $('#pass-current').val(lengkap.pass);

  $(document).on('click', '#btn-toggle-pass', function(){
    const $in = $('#pass-current');
    if($in.attr('type') === 'password'){ $in.attr('type','text'); $(this).text('Sembunyikan'); }
    else { $in.attr('type','password'); $(this).text('Lihat'); }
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
    const email = $('#profil-email').val().trim();
    const hp = $('#profil-hp').val().trim();

    const users = DB.users();
    const i = users.findIndex(u => u.id === user.id);
    if(i === -1){ toast('User tidak ditemukan!', 'no'); return; }

    users[i].nama = nama;
    users[i].email = email;
    users[i].hp = hp;
    DB.saveUsers(users);

    user.nama = nama;
    user.email = email;
    user.hp = hp;
    setUser(user);

    DB.catatLog('Edit profil kepala');
    toast('Profil disimpan!', 'ok');
  });

  $(document).on('submit', '#form-password', function(e){
    e.preventDefault();
    const lama = $('#pass-lama').val().trim();
    const baru = $('#pass-baru').val().trim();
    const konf = $('#pass-konfirmasi').val().trim();

    if(!lama || !baru || !konf){ toast('Lengkapi!', 'warn'); return; }
    if(baru !== konf){ toast('Konfirmasi tidak cocok!', 'no'); return; }
    if(baru.length < 6){ toast('Minimal 6 karakter!', 'warn'); return; }

    const users = DB.users();
    const i = users.findIndex(u => u.id === user.id);
    if(i === -1){ toast('User tidak ditemukan!', 'no'); return; }
    if(users[i].pass !== lama){ toast('Password lama salah!', 'no'); return; }

    users[i].pass = baru;
    DB.saveUsers(users);
    user.pass = baru;
    setUser(user);
    if($('#pass-current').length) $('#pass-current').val(baru);

    DB.catatLog('Ganti password kepala');
    toast('Password diubah!', 'ok');
    this.reset();
  });
});