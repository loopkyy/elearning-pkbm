/* =========================================================
   siswa-js/profil.js — Logic halaman profil siswa
   ========================================================= */
$(function(){
  if(!$('#form-profil').length) return;
  const user = requireLogin('siswa');
  if(!user) return;

  const dataTerbaru = DB.users().find(u => u.id === user.id) || user;

  $('#profil-avatar').text(dataTerbaru.avatar || dataTerbaru.nama.charAt(0));
  $('#profil-nama-display').text(dataTerbaru.nama);
  $('#profil-nisn').text(dataTerbaru.nisn || 'Belum diisi');

  $('#profil-nama').val(dataTerbaru.nama);
  $('#profil-nisn-input').val(dataTerbaru.nisn || 'Belum diisi');
  $('#profil-email').val(dataTerbaru.email);
  $('#profil-hp').val(dataTerbaru.hp || '');

  const kelasStr = dataTerbaru.kelas || '';
  const paketMatch = kelasStr.match(/Paket\s+[BC]/);
  const kelasMatch = kelasStr.match(/Kelas\s+\d+/);
  $('#profil-paket').val(paketMatch ? paketMatch[0] : '-');
  $('#profil-kelas').val(kelasMatch ? kelasMatch[0] : '-');

  if(dataTerbaru && $('#pass-current').length) $('#pass-current').val(dataTerbaru.pass);

  $(document).on('click', '#btn-toggle-pass', function(){
    const $in = $('#pass-current');
    if($in.attr('type') === 'password'){ $in.attr('type','text'); $(this).text('Sembunyikan'); }
    else { $in.attr('type','password'); $(this).text('Lihat'); }
  });

  $(document).on('submit', '#form-profil', function(e){
    e.preventDefault();

    const valid = validasiForm([
      { selector:'#profil-nama', label:'Nama Lengkap', min:3 },
      { selector:'#profil-hp',   label:'Nomor HP / WhatsApp', type:'phone', required:false }
    ]);
    if(!valid) return;

    const nama = $('#profil-nama').val().trim();
    const hp = $('#profil-hp').val().trim();

    const users = DB.users();
    const i = users.findIndex(u => u.id === user.id);
    if(i === -1){ toast('User tidak ditemukan!', 'no'); return; }

    users[i].nama = nama;
    if(hp) users[i].hp = hp;
    DB.saveUsers(users);

    user.nama = nama;
    if(hp) user.hp = hp;
    setUser(user);

    $('#profil-nama-display').text(nama);

    DB.catatLog('Edit profil siswa');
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
    if($('#pass-current').length) $('#pass-current').val(baru);

    DB.catatLog('Ganti password siswa');
    toast('Password diubah!', 'ok');
    this.reset();
  });
});