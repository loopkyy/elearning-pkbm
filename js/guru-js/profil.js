/* =========================================================
   guru-js/profil.js — Logic halaman profil guru
   ========================================================= */
$(function(){
  if(!$('#profil-nama').length) return;
  const user = requireLogin('guru');
  if(!user) return;

  $('#profil-avatar').text(user.avatar || user.nama.charAt(0));
  $('#profil-nama').text(user.nama);
  $('#profil-email').text(user.email);

  const $list = $('#list-mengajar');
  $list.empty();
  if(user.mengajar && user.mengajar.length > 0){
    user.mengajar.forEach(m => {
      $list.append(`<span class="bd info" style="margin:2px">${esc(m.mapel)} - ${esc(m.kelas)}</span>`);
    });
  }

  const lengkap = DB.users().find(u => u.id === user.id);
  if(lengkap && $('#pass-current').length) $('#pass-current').val(lengkap.pass);

  $(document).on('click', '#btn-toggle-pass', function(){
    const $in = $('#pass-current');
    if($in.attr('type') === 'password'){ $in.attr('type','text'); $(this).text('Sembunyikan'); }
    else { $in.attr('type','password'); $(this).text('Lihat'); }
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
    DB.catatLog('Ganti password guru');
    toast('Password diubah!', 'ok');
    this.reset();
  });
});