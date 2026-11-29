$(function(){
  if(!$('#tabel-jadwal').length) return;
  const user = requireLogin('admin');
  if(!user) return;

  const guruList = DB.users().filter(u => u.role === 'guru');
  const $guru = $('#jadwal-guru');
  $guru.empty().append('<option value="">-- Pilih Guru --</option>');
  guruList.forEach(g => $guru.append(`<option value="${g.id}">${esc(g.nama)}</option>`));

  const urlParams = new URLSearchParams(window.location.search);
  const guruIdFromUrl = urlParams.get('guru');
  if(guruIdFromUrl){
    $guru.val(guruIdFromUrl).trigger('change');
  }

  $('#jadwal-guru').off('change').on('change', function(){
    const guruId = $(this).val();
    const $penugasan = $('#jadwal-penugasan');
    $penugasan.empty();

    if(!guruId){
      $penugasan.append('<option value="">-- Pilih Guru Dulu --</option>');
      return;
    }

    const guru = DB.users().find(u => u.id === guruId);
    const mengajar = guru && guru.mengajar ? guru.mengajar : [];

    if(mengajar.length === 0){
      $penugasan.append('<option value="">Guru belum punya penugasan</option>');
      return;
    }

    $penugasan.append('<option value="">-- Pilih Penugasan --</option>');
    mengajar.forEach((m) => {
      const value = `${esc(m.kelas)}||${esc(m.mapel)}`;
      $penugasan.append(`<option value="${value}">${esc(m.kelas)} — ${esc(m.mapel)}</option>`);
    });
  });

  // dua rentang jam bentrok kalau mulai A < selesai B dan selesai A > mulai B
/* komentar: fungsi isOverlap */
  function isOverlap(mulaiA, selesaiA, mulaiB, selesaiB){
    return (mulaiA < selesaiB) && (selesaiA > mulaiB);
  }

/* komentar: fungsi renderTabelJadwal */
  function renderTabelJadwal(){
    const $tbody = $('#tabel-jadwal');
    const data = DB.jadwal();
    $tbody.empty();

    if(data.length === 0){
      $tbody.append('<tr><td colspan="6" class="col-center mut">Belum ada jadwal.</td></tr>');
      return;
    }

    const hariUrut = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
    data.sort((a, b) => {
      const h = hariUrut.indexOf(a.hari) - hariUrut.indexOf(b.hari);
      if(h !== 0) return h;
      return a.jamMulai.localeCompare(b.jamMulai);
    });

    data.forEach(j => {
      const guru = DB.users().find(u => u.id === j.guruId);
      const namaGuru = guru ? guru.nama : '-';

      $tbody.append(`<tr data-id="${j.id}">
        <td><span class="bd info">${j.hari}</span></td>
        <td><strong>${j.jamMulai} - ${j.jamSelesai}</strong></td>
        <td>${esc(j.kelas)}</td>
        <td>${esc(j.mapel)}</td>
        <td>${esc(namaGuru)}</td>
        <td class="col-center">
          <div style="display:inline-flex;gap:6px">
            <button class="btn kecil ghost btn-edit-jadwal" data-id="${j.id}">Edit</button>
            <button class="btn kecil merah btn-hapus-jadwal" data-id="${j.id}">Hapus</button>
          </div>
        </td>
      </tr>`);
    });
  }
  renderTabelJadwal();

  $(document).on('submit', '#form-tambah-jadwal', function(e){
    e.preventDefault();
    const guruId = $('#jadwal-guru').val();
    const penugasan = $('#jadwal-penugasan').val();
    const hari = $('#jadwal-hari').val();
    const jamMulai = $('#jadwal-jam-mulai').val();
    const jamSelesai = $('#jadwal-jam-selesai').val();

    if(!guruId || !penugasan || !hari || !jamMulai || !jamSelesai){
      toast('Lengkapi semua data!', 'warn'); return;
    }
    if(jamMulai >= jamSelesai){
      toast('Jam selesai harus > jam mulai!', 'warn'); return;
    }

    const [kelas, mapel] = penugasan.split('||');

    // satu kelas di hari yang sama ga boleh punya dua pelajaran dengan jam tumpang tindih
    const bentrokKelas = DB.jadwal().find(j =>
      j.kelas === kelas && j.hari === hari &&
      isOverlap(jamMulai, jamSelesai, j.jamMulai, j.jamSelesai)
    );
    if(bentrokKelas){
      toast(`Bentrok kelas: ${bentrokKelas.mapel} (${bentrokKelas.jamMulai}-${bentrokKelas.jamSelesai})!`, 'no'); return;
    }

    // guru yang sama juga ga boleh ngajar dua kelas di jam yang sama
    const bentrokGuru = DB.jadwal().find(j =>
      j.guruId === guruId && j.hari === hari &&
      isOverlap(jamMulai, jamSelesai, j.jamMulai, j.jamSelesai)
    );
    if(bentrokGuru){
      const guru = DB.users().find(u => u.id === guruId);
      toast(`Bentrok guru: ${guru ? guru.nama : 'Guru'} sudah ngajar ${bentrokGuru.kelas} jam ${bentrokGuru.jamMulai}-${bentrokGuru.jamSelesai}!`, 'no'); return;
    }

    let data = DB.jadwal();
    data.push({
      id: 'J' + Date.now(),
      kelas, mapel, guruId, hari, jamMulai, jamSelesai
    });
    DB.saveJadwal(data);
    DB.catatLog(`Tambah jadwal: ${mapel} - ${kelas} (${hari} ${jamMulai}-${jamSelesai})`);
    toast('Jadwal berhasil ditambahkan!', 'ok');
    this.reset();
    $('#jadwal-guru').val('');
    $('#jadwal-penugasan').empty().append('<option value="">-- Pilih Guru Dulu --</option>');
    $('#jadwal-jam-mulai').val('08:00');
    $('#jadwal-jam-selesai').val('09:30');
    renderTabelJadwal();
  });

  $(document).on('click', '.btn-hapus-jadwal', function(){
    const id = $(this).data('id');
    konfirmasi('Hapus jadwal ini?', () => {
      const data = DB.jadwal().filter(j => j.id !== id);
      DB.saveJadwal(data);
      DB.catatLog(`Hapus jadwal ${id}`);
      toast('Jadwal dihapus.', 'ok');
      renderTabelJadwal();
    });
  });

  $(document).on('click', '.btn-edit-jadwal', function(){
    const id = $(this).data('id');
    const jadwal = DB.jadwal().find(j => j.id === id);
    if(!jadwal) return;

    const hariOptions = ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'].map(h =>
      `<option ${h === jadwal.hari ? 'selected' : ''}>${h}</option>`
    ).join('');

    const $m = $(`<div class="modal-overlay show">
      <div class="modal-box" style="max-width:500px">
        <h3>Edit Jadwal</h3>
        <form id="form-edit-jadwal" class="form" style="margin-top:12px">
          <div style="padding:12px; background:var(--pri-2); border-radius:8px; margin-bottom:12px">
            <p style="font-size:13px; margin:0"><b>${esc(jadwal.kelas)}</b> — <b>${esc(jadwal.mapel)}</b></p>
          </div>
          <div class="form-row">
            <label>Hari <select id="edit-jadwal-hari">${hariOptions}</select></label>
          </div>
          <div class="form-row">
            <label>Jam Mulai <input type="time" id="edit-jadwal-jam-mulai" value="${jadwal.jamMulai}" required></label>
            <label>Jam Selesai <input type="time" id="edit-jadwal-jam-selesai" value="${jadwal.jamSelesai}" required></label>
          </div>
          <div class="modal-actions" style="margin-top:16px">
            <button type="button" class="btn ghost" data-tutup>Batal</button>
            <button type="submit" class="btn">Simpan</button>
          </div>
        </form>
      </div>
    </div>`);
    $('body').append($m);
    $m.on('click', '[data-tutup]', () => $m.remove());
    $m.on('click', function(e){ if(e.target === this) $m.remove(); });

    $m.find('#form-edit-jadwal').on('submit', function(e){
      e.preventDefault();
      const hari = $('#edit-jadwal-hari').val();
      const jamMulai = $('#edit-jadwal-jam-mulai').val();
      const jamSelesai = $('#edit-jadwal-jam-selesai').val();

      if(jamMulai >= jamSelesai){ toast('Jam selesai harus > jam mulai!', 'warn'); return; }

      const bentrokKelasEdit = DB.jadwal().find(j =>
        j.id !== id &&
        j.kelas === jadwal.kelas && j.hari === hari &&
        isOverlap(jamMulai, jamSelesai, j.jamMulai, j.jamSelesai)
      );
      if(bentrokKelasEdit){
        toast(`Bentrok kelas: ${bentrokKelasEdit.mapel} (${bentrokKelasEdit.jamMulai}-${bentrokKelasEdit.jamSelesai})!`, 'no'); return;
      }

      const bentrokGuruEdit = DB.jadwal().find(j =>
        j.id !== id &&
        j.guruId === jadwal.guruId && j.hari === hari &&
        isOverlap(jamMulai, jamSelesai, j.jamMulai, j.jamSelesai)
      );
      if(bentrokGuruEdit){
        const guru = DB.users().find(u => u.id === jadwal.guruId);
        toast(`Bentrok guru: ${guru ? guru.nama : 'Guru'} sudah ngajar ${bentrokGuruEdit.kelas} jam ${bentrokGuruEdit.jamMulai}-${bentrokGuruEdit.jamSelesai}!`, 'no'); return;
      }

      let data = DB.jadwal();
      const idx = data.findIndex(j => j.id === id);
      if(idx !== -1){
        data[idx].hari = hari;
        data[idx].jamMulai = jamMulai;
        data[idx].jamSelesai = jamSelesai;
        DB.saveJadwal(data);
        DB.catatLog(`Edit jadwal ${id}`);
        toast('Jadwal diperbarui!', 'ok');
        $m.remove();
        renderTabelJadwal();
      }
    });
  });

  $(document).on('input', '#search-jadwal', function(){
    const q = $(this).val().toLowerCase();
    $('#tabel-jadwal tr').each(function(){
      $(this).toggle($(this).text().toLowerCase().indexOf(q) > -1);
    });
  });
});
