/* =========================================================
   admin-js/data-guru.js — Logic halaman data guru
   ========================================================= */
$(function(){
  if(!$('#tabel-guru').length && !$('#form-tambah-guru').length) return;
  const user = requireLogin('admin');
  if(!user) return;

  // ===== RENDER TABEL GURU =====
  function renderTabelGuru(){
    const $tbody = $('#tabel-guru');
    if(!$tbody.length) return;

    const data = DB.users().filter(u => u.role === 'guru');
    $tbody.empty();

    if(data.length === 0){
      $tbody.append('<tr><td colspan="5" class="col-center mut">Belum ada data guru.</td></tr>');
      return;
    }

    data.forEach(g => {
      let infoMengajar = '-';
      if(g.mengajar && g.mengajar.length > 0){
        infoMengajar = g.mengajar
          .map(m => `<span style="display:inline-block; margin:2px 4px 2px 0; padding:2px 8px; background:var(--pri-2); border-radius:6px; font-size:11px; color:var(--pri-d)">${esc(m.mapel)} · ${esc(m.kelas)}</span>`)
          .join('');
      }

      const jumlahJadwal = (DB.jadwal ? DB.jadwal() : []).filter(j => j.guruId === g.id).length;

      $tbody.append(`
        <tr data-id="${esc(g.id)}">
          <td><strong>${esc(g.nama)}</strong></td>
          <td class="mut">${esc(g.email)}</td>
          <td>${infoMengajar}</td>
          <td class="col-center"><span class="bd ok">Aktif</span></td>
          <td class="col-center">
            <div style="display:inline-flex;gap:6px">
              <button type="button" class="btn kecil ghost btn-lihat-jadwal" data-id="${esc(g.id)}">Jadwal (${jumlahJadwal})</button>
              <button type="button" class="btn kecil ghost btn-edit-guru" data-id="${esc(g.id)}">Edit</button>
              <button type="button" class="btn kecil ghost btn-reset-pass-guru" data-id="${esc(g.id)}">Reset Password</button>
              <button type="button" class="btn kecil merah btn-hapus" data-id="${esc(g.id)}">Hapus</button>
            </div>
          </td>
        </tr>
      `);
    });
  }
  renderTabelGuru();

  if($('#penugasan-container').length && $('#penugasan-container').children().length === 0){
    $('#penugasan-container').append(buatBarisPenugasan());
    $('#penugasan-container .btn-hapus-penugasan').css('visibility', 'hidden');
  }

  // ===== TAMBAH GURU =====
  $(document).on('click', '#btn-tambah-penugasan', function(){
    $('#penugasan-container').append(buatBarisPenugasan());
  });

  $(document).on('click', '.btn-hapus-penugasan', function(){
    if($(this).closest('#penugasan-container').length && $('#penugasan-container .penugasan-row').length <= 1){
      toast('Minimal harus ada satu penugasan!', 'warn'); return;
    }
    $(this).closest('.penugasan-row').remove();
  });

  $(document).on('click', '#btn-acak-pass-guru', function(){
    $('#guru-password').val(generatePassword());
  });

  $(document).on('submit', '#form-tambah-guru', function(e){
    e.preventDefault();

    const valid = validasiForm([
      { selector:'#guru-nama',     label:'Nama',     min:3 },
      { selector:'#guru-email',    label:'Email',    type:'email' },
      { selector:'#guru-password', label:'Password', min:6 }
    ]);
    if(!valid) return;

    const mengajar = [];
    $('#penugasan-container .penugasan-row').each(function(){
      const kelas = $(this).find('.p-kelas').val();
      const mapel = $(this).find('.p-mapel').val();
      if(kelas && mapel) mengajar.push({ kelas, mapel });
    });

    if(mengajar.length === 0){
      toast('Minimal satu penugasan harus diisi!', 'warn');
      return;
    }

    const nama = $('#guru-nama').val().trim();
    const email = $('#guru-email').val().trim().toLowerCase();
    const password = $('#guru-password').val().trim();

    const users = DB.users();
    if(users.find(u => u.email === email)){
      toast('Email sudah terdaftar!', 'no');
      return;
    }

    users.push({
      id: 'G' + Date.now(),
      role: 'guru',
      nama, email,
      pass: password,
      avatar: nama.charAt(0).toUpperCase(),
      mengajar: mengajar
    });
    DB.saveUsers(users);
    DB.catatLog(`Tambah guru: ${nama}`);

    toast(`Akun guru ${nama.split(' ')[0]} berhasil dibuat!`, 'ok');

    $('body').append(`
      <div class="modal-overlay show">
        <div class="modal-box">
          <h3>Akun Guru Berhasil Dibuat</h3>
          <p>Berikan info login ini ke guru:</p>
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
    $('#penugasan-container').html(buatBarisPenugasan());
    $('#penugasan-container .btn-hapus-penugasan').css('visibility', 'hidden');
    renderTabelGuru();
  });

  // ===== UBAH KELAS PENUGASAN → UPDATE MAPEL =====
  $(document).on('change', '#penugasan-container .p-kelas', function(){
    const kelas = $(this).val();
    const paket = getPaketDariKelas(kelas);
    const $row = $(this).closest('.penugasan-row');
    const $mapel = $row.find('.p-mapel');
    const mapelLama = $mapel.val();

    let daftarMapelBaru = [];
    const mapelPaketData = (typeof DB !== 'undefined' && DB.mapelPaket) ? DB.mapelPaket() : {};
    if(mapelPaketData && mapelPaketData[paket]){
      daftarMapelBaru = mapelPaketData[paket];
    }
    const mapelValid = daftarMapelBaru.includes(mapelLama) ? mapelLama : daftarMapelBaru[0] || '';

    $mapel.html(getMapelOptions(paket, mapelValid));
  });

  // ===== EDIT GURU =====
  $(document).on('click', '.btn-edit-guru', function(){
    const id = $(this).data('id');
    const users = DB.users();
    const guru = users.find(u => u.id === id);
    if(!guru) return;

    const penugasanHTML = (guru.mengajar || []).map(m => buatBarisPenugasan(m.kelas, m.mapel)).join('');

    const $modal = $(`
      <div class="modal-overlay show">
        <div class="modal-box" style="max-width:640px; max-height:90vh; overflow-y:auto">
          <h3>Edit Data Guru</h3>
          <form id="form-edit-guru" class="form" style="margin-top:12px">
            <div class="form-row">
              <label>Nama <input type="text" id="edit-nama" value="${esc(guru.nama)}" required></label>
              <label>Email <input type="email" id="edit-email" value="${esc(guru.email)}" required></label>
            </div>
            <label>Password <input type="text" id="edit-pass" value="${esc(guru.pass)}" required></label>
            <div style="border-top:1px solid var(--b); padding-top:16px; margin-top:8px;">
              <p style="font-size:13px; font-weight:600; color:var(--n); margin-bottom:12px;">Penugasan Mengajar</p>
              <div id="edit-penugasan-container">${penugasanHTML}</div>
              <button type="button" id="btn-tambah-penugasan-edit" class="btn kecil ghost" style="margin-top:8px">+ Tambah Penugasan</button>
            </div>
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

    $modal.find('#btn-tambah-penugasan-edit').on('click', function(){
      $modal.find('#edit-penugasan-container').append(buatBarisPenugasan());
    });

    $modal.find('.btn-hapus-penugasan').on('click', function(){
      $(this).closest('.penugasan-row').remove();
    });

    $modal.on('change', '#edit-penugasan-container .p-kelas', function(){
      const kelas = $(this).val();
      const paket = getPaketDariKelas(kelas);
      const $row = $(this).closest('.penugasan-row');
      const $mapel = $row.find('.p-mapel');
      const mapelLama = $mapel.val();

      let daftarMapelBaru = [];
      const mapelPaketData = (typeof DB !== 'undefined' && DB.mapelPaket) ? DB.mapelPaket() : {};
      if(mapelPaketData && mapelPaketData[paket]){
        daftarMapelBaru = mapelPaketData[paket];
      }
      const mapelValid = daftarMapelBaru.includes(mapelLama) ? mapelLama : daftarMapelBaru[0] || '';

      $mapel.html(getMapelOptions(paket, mapelValid));
    });

    $modal.find('#form-edit-guru').on('submit', function(e){
      e.preventDefault();

      const valid = validasiForm([
        { selector:'#edit-nama',  label:'Nama',     min:3 },
        { selector:'#edit-email', label:'Email',    type:'email' },
        { selector:'#edit-pass',  label:'Password', min:6 }
      ]);
      if(!valid) return;

      const newNama = $('#edit-nama').val().trim();
      const newEmail = $('#edit-email').val().trim().toLowerCase();
      const newPass = $('#edit-pass').val().trim();

      const newMengajar = [];
      $modal.find('#edit-penugasan-container .penugasan-row').each(function(){
        const kelas = $(this).find('.p-kelas').val();
        const mapel = $(this).find('.p-mapel').val();
        if(kelas && mapel) newMengajar.push({ kelas, mapel });
      });

      if(newMengajar.length === 0){
        toast('Minimal satu penugasan harus diisi!', 'warn');
        return;
      }

      const users = DB.users();
      if(users.find(u => u.id !== id && u.email.toLowerCase() === newEmail)){
        toast('Email sudah dipakai akun lain!', 'no');
        return;
      }
      const idx = users.findIndex(u => u.id === id);
      if(idx !== -1){
        users[idx].nama = newNama;
        users[idx].email = newEmail;
        users[idx].pass = newPass;
        users[idx].mengajar = newMengajar;
        DB.saveUsers(users);
        DB.catatLog(`Edit guru: ${newNama}`);
        toast('Data guru berhasil diperbarui!', 'ok');
        $modal.remove();
        renderTabelGuru();
      }
    });
  });

  // ===== LIHAT JADWAL GURU =====
  $(document).on('click', '.btn-lihat-jadwal', function(){
    const guruId = $(this).data('id');
    const guru = DB.users().find(u => u.id === guruId);
    if(!guru) return;

    const jadwalGuru = (DB.jadwal ? DB.jadwal() : []).filter(j => j.guruId === guruId);

    const hariUrut = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
    jadwalGuru.sort((a, b) => {
      const h = hariUrut.indexOf(a.hari) - hariUrut.indexOf(b.hari);
      if(h !== 0) return h;
      return a.jamMulai.localeCompare(b.jamMulai);
    });

    let html = '';
    if(jadwalGuru.length === 0){
      html = '<tr><td colspan="4" class="col-center mut">Belum ada jadwal.</td></tr>';
    } else {
      jadwalGuru.forEach(j => {
        html += `<tr>
          <td><span class="bd info">${j.hari}</span></td>
          <td><strong>${j.jamMulai} - ${j.jamSelesai}</strong></td>
          <td>${esc(j.kelas)}</td>
          <td>${esc(j.mapel)}</td>
        </tr>`;
      });
    }

    const $m = $(`<div class="modal-overlay show">
      <div class="modal-box" style="max-width:600px;max-height:85vh;overflow-y:auto">
        <h3>Jadwal: ${esc(guru.nama)}</h3>
        <p class="mut" style="font-size:12px;margin-bottom:16px">Total jadwal: <b>${jadwalGuru.length}</b></p>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Hari</th><th>Jam</th><th>Kelas</th><th>Mapel</th></tr></thead>
            <tbody>${html}</tbody>
          </table>
        </div>
        <div class="modal-actions" style="margin-top:16px">
          <button type="button" class="btn ghost" data-tutup>Tutup</button>
          <a href="data-jadwal.html?guru=${guruId}" class="btn">+ Tambah Jadwal</a>
        </div>
      </div>
    </div>`);
    $('body').append($m);
    $m.on('click', '[data-tutup]', () => $m.remove());
    $m.on('click', function(e){ if(e.target === this) $m.remove(); });
  });

  // ===== HAPUS GURU =====
  $(document).on('click', '.btn-hapus', function(){
    const id = $(this).data('id');
    const target = DB.users().find(u => u.id === id);
    if(!target) return;

    const punyaTugas = DB.tugas().some(t => t.guruId === id) || DB.ujian().some(u => u.guruId === id);
    const peringatan = punyaTugas
      ? ' Guru ini sudah punya tugas/ujian; konten tersebut ikut dihapus.' : '';

    konfirmasi(`Hapus guru <b>${esc(target.nama)}</b> beserta jadwal dan absensinya?${peringatan}`, () => {
      DB.saveUsers(DB.users().filter(u => u.id !== id));
      DB.saveAbsensiGuru(DB.absensiGuru().filter(a => a.guruId !== id));
      DB.saveJadwal(DB.jadwal().filter(j => j.guruId !== id));
      DB.saveSesiAbsen(DB.sesiAbsen().filter(s => s.guruId !== id));
      DB.saveMateri(DB.materi().filter(m => m.guruId !== id));
      const tugasIds = DB.tugas().filter(t => t.guruId === id).map(t => t.id);
      DB.saveTugas(DB.tugas().filter(t => t.guruId !== id));
      DB.saveJawaban(DB.jawaban().filter(j => !tugasIds.includes(j.tugasId)));
      const ujianIds = DB.ujian().filter(u => u.guruId === id).map(u => u.id);
      DB.saveUjian(DB.ujian().filter(u => u.guruId !== id));
      DB.saveJawabanUjian(DB.jawabanUjian().filter(j => !ujianIds.includes(j.ujianId)));
      DB.catatLog(`Hapus guru: ${target.nama}`);
      toast('Data guru berhasil dihapus!', 'ok');
      renderTabelGuru();
    });
  });

  // ===== RESET PASSWORD GURU =====
  $(document).on('click', '.btn-reset-pass-guru', function(){
    const id = $(this).data('id');
    const g = DB.users().find(u => u.id === id);
    if(!g) return;
    konfirmasi(`Reset password ${esc(g.nama)}?`, () => {
      const baru = generatePassword();
      const users = DB.users();
      users[users.findIndex(u => u.id === id)].pass = baru;
      DB.saveUsers(users);
      DB.catatLog(`Reset password guru: ${g.nama}`);
      $('body').append(`
        <div class="modal-overlay show"><div class="modal-box">
          <h3>Password Baru</h3>
          <p>Berikan ke <b>${esc(g.nama)}</b>:</p>
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;margin:12px 0">
            <p style="margin-bottom:4px"><b>Email:</b> ${esc(g.email)}</p>
            <p><b>Password:</b> <code>${esc(baru)}</code></p>
          </div>
          <div class="modal-actions"><button class="btn" onclick="$(this).closest('.modal-overlay').remove()">Tutup</button></div>
        </div></div>`);
    });
  });

  // ===== CARI =====
  $(document).on('input', '#search-input', function(){
    const q = $(this).val().toLowerCase();
    $('#tabel-guru tr').each(function(){
      $(this).toggle($(this).text().toLowerCase().indexOf(q) > -1);
    });
  });
});
