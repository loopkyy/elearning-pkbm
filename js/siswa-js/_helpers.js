/* =========================================================
   siswa-js/_helpers.js — Helper khusus halaman siswa
   Wajib di-load di semua halaman siswa, SEBELUM file halaman.
   ========================================================= */

// ===== UPDATE BADGE TUGAS DI SIDEBAR =====
window.updateBadgeTugas = function(){
  const $badge = $('#badge-tugas-siswa');
  if(!$badge.length) return;

  const user = getUser();
  if(!user) return;

  const hariIni = tglLokal();
  const tugasAktif = DB.tugas().filter(t =>
    t.kelas === user.kelas && t.status === 'aktif' && t.deadline >= hariIni
  );
  const jawabanSiswa = DB.jawaban().filter(j => j.siswaId === user.id);
  const belumDikerjakan = tugasAktif.filter(t =>
    !jawabanSiswa.find(j => j.tugasId === t.id)
  );

  if(belumDikerjakan.length > 0){
    $badge.text(belumDikerjakan.length).show();
  } else {
    $badge.hide();
  }
};

// ===== MODAL PREVIEW (PDF / Video) =====
window.bukaPreview = function(judul, kontenHTML){
  $('.modal-preview').remove();
  const $modal = $(`
    <div class="modal-preview">
      <div class="modal-preview-header">
        <h3>${judul}</h3>
        <button class="btn-tutup-preview">×</button>
      </div>
      <div class="modal-preview-body">${kontenHTML}</div>
    </div>
  `);
  $('body').append($modal);
  setTimeout(()=> $modal.addClass('show'), 30);

  $modal.find('.btn-tutup-preview').on('click', function(){
    $modal.removeClass('show');
    setTimeout(()=> $modal.remove(), 200);
  });
  $modal.on('click', function(e){
    if(e.target === this){ $modal.removeClass('show'); setTimeout(()=> $modal.remove(), 200); }
  });
};