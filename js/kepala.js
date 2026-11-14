/* =========================================================
   kepala.js — Logic halaman Kepala PKBM
   ========================================================= */
$(function(){
  const user = requireLogin('kepala');
  if(!user) return;

  if($('#sapa-nama').length){
    $('#sapa-nama').text('Halo, ' + user.nama.split(' ')[0] + '! 👋');
  }

  /* ---------- RENDER TABEL VALIDASI (Dinamis) ---------- */
  function renderValidasi(tipe){
    // Cari elemen tabel berdasarkan tipenya
    const $tbody = tipe === 'nilai' ? $('#tabel-val-nilai tbody') : $('#tabel-val-skl tbody');
    if(!$tbody.length) return;

    const data = DB.validasi().filter(v => v.tipe === tipe);
    $tbody.empty();

    data.forEach(v => {
      let badge = '';
      let aksi = '';

      if(v.status === 'menunggu'){
        badge = '<span class="bd warn">Menunggu</span>';
        aksi = `
          <div style="display:inline-flex;gap:6px">
            <button class="btn kecil btn-setuju" data-id="${v.id}">Setujui</button>
            <button class="btn kecil merah btn-tolak" data-id="${v.id}">Tolak</button>
          </div>`;
      } else if(v.status === 'disetujui'){
        badge = '<span class="bd ok">Disetujui</span>';
        aksi = `<a class="btn kecil ghost" href="#">Lihat</a>`;
      } else {
        badge = '<span class="bd no">Ditolak</span>';
        aksi = `<span class="mut">-</span>`;
      }

      // Cari nama tutor dari data users (jika ada)
      const tutor = DB.users().find(u => u.id === v.tutorId);
      const namaTutor = tutor ? tutor.nama : 'Tutor';

      $tbody.append(`
        <tr>
          <td><strong>${namaTutor}</strong></td>
          <td>${v.kelas}</td>
          <td>${v.mapel}</td>
          <td>${v.semester}</td>
          <td class="col-center"><strong style="color:var(--pri)">${v.rataRata}</strong></td>
          <td class="col-center">${v.jumlahSiswa}</td>
          <td class="col-center">${badge}</td>
          <td class="col-center">${aksi}</td>
        </tr>
      `);
    });
  }

  // Render saat halaman dimuat
  renderValidasi('nilai');
  renderValidasi('skl');

  /* ---------- AKSI SETUJUI / TOLAK ---------- */
  $(document).on('click', '.btn-setuju, .btn-tolak', function(){
    const id = $(this).data('id');
    const isSetuju = $(this).hasClass('btn-setuju');
    
    konfirmasi(`Yakin ingin ${isSetuju ? 'menyetujui' : 'menolak'} pengajuan ini?`, () => {
      let data = DB.validasi();
      const idx = data.findIndex(v => v.id === id);
      
      if(idx !== -1){
        // Ubah status
        data[idx].status = isSetuju ? 'disetujui' : 'ditolak';
        DB.saveValidasi(data);
        
        toast(`Pengajuan berhasil ${isSetuju ? 'disetujui' : 'ditolak'}!`, 'ok');
        
        // Render ulang tabel tanpa reload
        renderValidasi('nilai');
        renderValidasi('skl');
      }
    });
  });
});