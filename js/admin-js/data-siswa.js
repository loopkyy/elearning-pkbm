/* =========================================================
   admin-js/data-siswa.js — Logic halaman data siswa
   ========================================================= */
$(function(){
  if(!$('#tabel-siswa').length && !$('#form-tambah-siswa').length) return;
  const user = requireLogin('admin');
  if(!user) return;

  function renderTabelSiswa(){
    const $tbody = $('#tabel-siswa');
    if(!$tbody.length) return;

    const data = DB.users().filter(u => u.role === 'siswa');
    $tbody.empty();

    if(data.length === 0){
      $tbody.append('<tr><td colspan="5" class="col-center mut">Belum ada data siswa.</td></tr>');
      return;
    }

    data.forEach(s => {
      let statusBadge = '<span class="bd ok">Aktif</span>';
      if(s.status === 'pending') statusBadge = '<span class="bd warn">Pending</span>';
      else if(s.status === 'nonaktif') statusBadge = '<span class="bd no">Nonaktif</span>';

      let aksi;
      if(s.status === 'pending'){
        aksi = `<div style="display:inline-flex;gap:6px">
            <button class="btn kecil btn-aktifkan" data-id="${esc(s.id)}">Aktifkan</button>
            <button class="btn kecil merah btn-hapus" data-id="${esc(s.id)}">Hapus</button>
          </div>`;
      } else {
        aksi = `<div style="display:inline-flex;gap:6px;flex-wrap:wrap;justify-content:center">
            <button class="btn kecil ghost btn-edit-siswa" data-id="${esc(s.id)}">Edit</button>
            ${s.status === 'nonaktif'
              ? `<button class="btn kecil btn-aktifkan" data-id="${esc(s.id)}">Aktifkan</button>`
              : `<button class="btn kecil ghost btn-nonaktifkan" data-id="${esc(s.id)}">Nonaktifkan</button>`}
            <button class="btn kecil ghost btn-reset-pass" data-id="${esc(s.id)}">Reset Password</button>
            <button class="btn kecil merah btn-hapus" data-id="${esc(s.id)}">Hapus</button>
          </div>`;
      }

      $tbody.append(`
        <tr data-id="${esc(s.id)}">
          <td><strong>${esc(s.nama)}</strong></td>
          <td>${esc(s.nisn || '-')}</td>
          <td>${esc(s.kelas)}</td>
          <td class="col-center status-badge">${statusBadge}</td>
          <td class="col-center">${aksi}</td>
        </tr>
      `);
    });
  }
  renderTabelSiswa();

  // ===== TAMBAH SISWA =====
  $(document).on('click', '#btn-acak-pass-siswa', function(){
    $('#siswa-password').val(generatePassword());
  });

  $(document).on('submit', '#form-tambah-siswa', function(e){
    e.preventDefault();

    const valid = validasiForm([
      { selector:'#siswa-nama',     label:'Nama',     min:3 },
      { selector:'#siswa-nisn',     label:'NISN',     type:'nisn' },
      { selector:'#siswa-email',    label:'Email',    type:'email' },
      { selector:'#siswa-password', label:'Password', min:6 }
    ]);
    if(!valid) return;

    const nama = $('#siswa-nama').val().trim();
    const nisn = $('#siswa-nisn').val().trim();
    const kelas = $('#siswa-kelas').val();
    const email = $('#siswa-email').val().trim().toLowerCase();
    const password = $('#siswa-password').val().trim();

    const users = DB.users();
    if(users.find(u => u.email === email)){
      toast('Email sudah terdaftar!', 'no');
      return;
    }

    users.push({
      id: 'S' + Date.now(),
      role: 'siswa',
      nama, nisn, kelas, email,
      pass: password,
      avatar: nama.charAt(0).toUpperCase(),
      status: 'aktif'
    });
    DB.saveUsers(users);
    DB.catatLog(`Tambah siswa: ${nama}`);

    toast(`Siswa ${nama.split(' ')[0]} berhasil ditambahkan!`, 'ok');

    $('body').append(`
      <div class="modal-overlay show">
        <div class="modal-box">
          <h3>Akun Siswa Berhasil Dibuat</h3>
          <p>Berikan info login ini ke siswa:</p>
          <div style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px; margin:12px 0;">
            <p style="margin-bottom:4px"><b>Email:</b> ${esc(email)}</p>
            <p><b>Password:</b> <code>${esc(password)}</code></p>
          </div>
          <div class="modal-actions">
            <button class="btn" onclick="$(this).closest('.modal-overlay').remove()">Tutup</button>
          </div>
        </div>
      </div>
    `);

    this.reset();
    renderTabelSiswa();
  });

  // ===== EDIT SISWA =====
  $(document).on('click', '.btn-edit-siswa', function(){
    const id = $(this).data('id');
    const users = DB.users();
    const siswa = users.find(u => u.id === id);
    if(!siswa) return;

    const $modal = $(`
      <div class="modal-overlay show">
        <div class="modal-box" style="max-width:500px">
          <h3>Edit Data Siswa</h3>
          <form id="form-edit-siswa" class="form" style="margin-top:12px">
            <label>Nama <input type="text" id="edit-siswa-nama" value="${esc(siswa.nama)}" required></label>
            <label>NISN <input type="text" id="edit-siswa-nisn" value="${esc(siswa.nisn || '')}" required></label>
            <label>Kelas <select id="edit-siswa-kelas">${getKelasOptions(siswa.kelas)}</select></label>
            <label>Email <input type="email" id="edit-siswa-email" value="${esc(siswa.email)}" required></label>
            <label>Password <input type="text" id="edit-siswa-pass" value="${esc(siswa.pass)}" required></label>
            <div class="modal-actions" style="margin-top:16px">
              <button type="button" class="btn ghost" data-tutup>Batal</button>
              <button type="submit" class="btn">Simpan Perubahan</button>
            </div>
          </form>
        </div>
      </div>
    `);
    $('body').append($modal);

    $modal.on('click', '[data-tutup]', function(){ $modal.remove(); });
    $modal.on('click', function(e){ if(e.target === this) $modal.remove(); });

    $modal.find('#form-edit-siswa').on('submit', function(e){
      e.preventDefault();

      const valid = validasiForm([
        { selector:'#edit-siswa-nama',  label:'Nama',     min:3 },
        { selector:'#edit-siswa-nisn',  label:'NISN',     type:'nisn' },
        { selector:'#edit-siswa-email', label:'Email',    type:'email' },
        { selector:'#edit-siswa-pass',  label:'Password', min:6 }
      ]);
      if(!valid) return;

      const newNama = $('#edit-siswa-nama').val().trim();
      const newNisn = $('#edit-siswa-nisn').val().trim();
      const newKelas = $('#edit-siswa-kelas').val();
      const newEmail = $('#edit-siswa-email').val().trim().toLowerCase();
      const newPass = $('#edit-siswa-pass').val().trim();

      const users = DB.users();
      if(users.find(u => u.id !== id && u.email.toLowerCase() === newEmail)){
        toast('Email sudah dipakai akun lain!', 'no');
        return;
      }
      const idx = users.findIndex(u => u.id === id);
      if(idx !== -1){
        users[idx].nama = newNama;
        users[idx].nisn = newNisn;
        users[idx].kelas = newKelas;
        users[idx].email = newEmail;
        users[idx].pass = newPass;
        DB.saveUsers(users);
        DB.catatLog(`Edit siswa: ${newNama}`);
        toast('Data siswa berhasil diperbarui!', 'ok');
        $modal.remove();
        renderTabelSiswa();
      }
    });
  });

  // ===== AKTIFKAN AKUN SISWA =====
  $(document).on('click', '.btn-aktifkan', function(){
    const id = $(this).data('id');
    konfirmasi('Aktifkan akun siswa ini?', () => {
      const users = DB.users();
      const idx = users.findIndex(u => u.id === id);
      if(idx !== -1){
        users[idx].status = 'aktif';
        DB.saveUsers(users);
        DB.catatLog(`Aktifkan akun siswa: ${users[idx].nama}`);
        toast('Akun berhasil diaktifkan!', 'ok');
        renderTabelSiswa();
      }
    });
  });

  // ===== NONAKTIFKAN =====
  $(document).on('click', '.btn-nonaktifkan', function(){
    const id = $(this).data('id');
    konfirmasi('Nonaktifkan akun siswa ini? Siswa tidak bisa login sampai diaktifkan lagi.', () => {
      const users = DB.users();
      const idx = users.findIndex(u => u.id === id);
      if(idx === -1) return;
      users[idx].status = 'nonaktif';
      DB.saveUsers(users);
      DB.catatLog(`Nonaktifkan akun siswa: ${users[idx].nama}`);
      toast('Akun dinonaktifkan.', 'ok');
      renderTabelSiswa();
    });
  });

  // ===== RESET PASSWORD =====
  $(document).on('click', '.btn-reset-pass', function(){
    const id = $(this).data('id');
    const siswa = DB.users().find(u => u.id === id);
    if(!siswa) return;
    konfirmasi(`Reset password ${esc(siswa.nama)}? Password lama tidak berlaku lagi.`, () => {
      const baru = generatePassword();
      const users = DB.users();
      const idx = users.findIndex(u => u.id === id);
      users[idx].pass = baru;
      DB.saveUsers(users);
      DB.catatLog(`Reset password siswa: ${siswa.nama}`);
      $('body').append(`
        <div class="modal-overlay show">
          <div class="modal-box">
            <h3>Password Baru</h3>
            <p>Berikan ke <b>${esc(siswa.nama)}</b>:</p>
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;margin:12px 0">
              <p style="margin-bottom:4px"><b>Email:</b> ${esc(siswa.email)}</p>
              <p><b>Password:</b> <code>${esc(baru)}</code></p>
            </div>
            <div class="modal-actions"><button class="btn" onclick="$(this).closest('.modal-overlay').remove()">Tutup</button></div>
          </div>
        </div>`);
    });
  });

  // ===== HAPUS (beserta data turunannya) =====
  $(document).on('click', '.btn-hapus', function(){
    const id = $(this).data('id');
    const target = DB.users().find(u => u.id === id);
    if(!target) return;
    konfirmasi(`Hapus siswa <b>${esc(target.nama)}</b> beserta jawaban tugas, ujian, absensi, dan nilainya? Tindakan ini tidak bisa dibatalkan.`, () => {
      DB.saveUsers(DB.users().filter(u => u.id !== id));
      DB.saveJawaban(DB.jawaban().filter(j => j.siswaId !== id));
      DB.saveJawabanUjian(DB.jawabanUjian().filter(j => j.siswaId !== id));
      DB.saveAbsensi(DB.absensi().filter(a => a.siswaId !== id));
      DB.saveNilai(DB.nilai().filter(n => n.siswaId !== id));
      DB.catatLog(`Hapus siswa: ${target.nama}`);
      toast('Data siswa berhasil dihapus!', 'ok');
      renderTabelSiswa();
    });
  });

  // ===== CARI =====
  $(document).on('input', '#search-input', function(){
    const q = $(this).val().toLowerCase();
    $('#tabel-siswa tr').each(function(){
      $(this).toggle($(this).text().toLowerCase().indexOf(q) > -1);
    });
  });
});
