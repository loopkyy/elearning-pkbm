/* =========================================================
   guru.js — Logic halaman Guru
   ========================================================= */
$(function(){
  const user = requireLogin('guru');
  if(!user) return;

  if($('#sapa-nama').length){
    $('#sapa-nama').text('Halo, ' + user.nama.split(' ')[0] + '! 👋');
  }

  /* =========================================
     RENDER TABEL (Dinamis)
     ========================================= */
  function renderSesiAbsen(){
    const $tbody = $('#tabel-sesi tbody');
    if(!$tbody.length) return;
    const data = JSON.parse(localStorage.getItem('pkbm_sesi_absen') || '[]');
    $tbody.empty();
    if(data.length === 0){
      $tbody.append('<tr><td colspan="6" class="col-center mut">Belum ada sesi.</td></tr>');
      return;
    }
    data.forEach(s => {
      $tbody.append(`
        <tr>
          <td>${tglID(s.tanggal)}</td>
          <td><strong>${s.kelas}</strong></td>
          <td>${s.mapel}</td>
          <td class="col-center"><strong style="color:var(--pri)">${s.hadir} / ${s.total}</strong></td>
          <td class="col-center"><span class="bd ${s.status === 'buka' ? 'info' : 'no'}">${s.status === 'buka' ? 'Sedang Dibuka' : 'Ditutup'}</span></td>
          <td class="col-center">
            ${s.status === 'buka' 
              ? `<button class="btn kecil merah btn-tutup-sesi" data-id="${s.id}">Tutup</button>`
              : `<a class="btn kecil ghost" href="#">Detail</a>`}
          </td>
        </tr>
      `);
    });
  }
  renderSesiAbsen();

  /* =========================================
     AKSI: BUKA SESI ABSEN
     ========================================= */
  $('#form-buka-sesi').on('submit', function(e){
    e.preventDefault();
    const kelas = $('#sesi-kelas').val();
    const mapel = $('#sesi-mapel').val();
    const tanggal = $('#sesi-tanggal').val();
    const kode = Math.random().toString(36).substring(2, 8).toUpperCase();

    let data = JSON.parse(localStorage.getItem('pkbm_sesi_absen') || '[]');
    data.unshift({
      id: 'S' + Date.now(),
      kelas, mapel, tanggal,
      kode: kode,
      hadir: 0,
      total: 25, // dummy
      status: 'buka'
    });
    localStorage.setItem('pkbm_sesi_absen', JSON.stringify(data));
    
    toast(`Sesi dibuka! Kode: ${kode}`, 'ok');
    renderSesiAbsen();
    $(this)[0].reset();
  });

  $(document).on('click', '.btn-tutup-sesi', function(){
    const id = $(this).data('id');
    let data = JSON.parse(localStorage.getItem('pkbm_sesi_absen') || '[]');
    const idx = data.findIndex(s => s.id === id);
    if(idx !== -1) data[idx].status = 'tutup';
    localStorage.setItem('pkbm_sesi_absen', JSON.stringify(data));
    toast('Sesi ditutup.', 'info');
    renderSesiAbsen();
  });

  /* =========================================
     AKSI: INPUT NILAI
     ========================================= */
  $(document).on('change', '.input-nilai', function(){
    const $row = $(this).closest('tr');
    const tugas = Number($row.find('.in-tugas').val()) || 0;
    const uts = Number($row.find('.in-uts').val()) || 0;
    const uas = Number($row.find('.in-uas').val()) || 0;
    const akhir = Math.round((tugas*0.3) + (uts*0.3) + (uas*0.4));
    $row.find('.val-akhir').text(akhir);
  });

});