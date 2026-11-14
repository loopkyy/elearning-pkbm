/* =========================================================
   siswa.js — Logic khusus halaman siswa
   ========================================================= */

$(function(){

  /* ---------- Cek Login (Proteksi Halaman) ---------- */
  const user = requireLogin('siswa');
  if(!user) return;

  /* ---------- 1. Dashboard: Sapa User ---------- */
  if($('#sapa-nama').length){
    $('#sapa-nama').text('Halo, ' + user.nama.split(' ')[0] + '! 👋');
  }


  /* =========================================
     FUNGSI RENDER DINAMIS (HTML <-> JS)
     ========================================= */
     
  // 1. Render Tabel Tugas & Dropdown
  function renderTugas(){
    const $tbody = $('#tabel-tugas tbody');
    const $select = $('#pilih-tugas');
    if(!$tbody.length) return;

    const data = DB.tugas();
    $tbody.empty(); // Kosongkan HTML dulu
    
    // Reset dropdown
    $select.html('<option value="">-- Pilih Tugas --</option>');

    data.forEach(t => {
      let badge = '';
      let nilai = '-';
      
      if(t.status === 'belum'){
        badge = '<span class="bd no">Belum Dikumpulkan</span>';
      } else if(t.status === 'menunggu'){
        badge = '<span class="bd warn">Menunggu Penilaian</span>';
      } else if(t.status === 'selesai'){
        badge = '<span class="bd ok">Selesai Dinilai</span>';
        nilai = `<strong style="color:var(--pri)">${t.nilai}</strong>`;
      }

      // Suntikkan baris HTML ke tabel
      $tbody.append(`
        <tr>
          <td><strong>${t.judul}</strong></td>
          <td>${t.mapel}</td>
          <td style="color:#c1272d;font-weight:600">${tglID(t.deadline)}</td>
          <td>${badge}</td>
          <td class="col-center">${nilai}</td>
        </tr>
      `);

      // Masukkan ke dropdown HANYA jika status belum
      if(t.status === 'belum'){
        $select.append(`<option value="${t.id}">${t.judul} (${t.mapel})</option>`);
      }
    });
  }

  // 2. Render Riwayat Absensi
  function renderAbsensi(){
    const $tbody = $('#tabel-riwayat tbody');
    if(!$tbody.length) return;

    const data = DB.absensi();
    $tbody.empty();

    data.forEach(a => {
      let badge = a.status === 'Hadir' ? 'bd ok' : (a.status === 'Izin' ? 'bd warn' : 'bd no');
      $tbody.append(`
        <tr>
          <td>${tglID(a.tanggal)}</td>
          <td><strong>${a.mapel}</strong></td>
          <td class="col-center"><span class="${badge}">${a.status}</span></td>
        </tr>
      `);
    });
  }

  // Panggil fungsi render saat halaman dimuat
  renderTugas();
  renderAbsensi();


  /* =========================================
     LOGIKA AKSI (INPUT & SUBMIT)
     ========================================= */

  // 1. Kumpulkan Tugas
  $('#form-kumpul-tugas').on('submit', function(e){
    e.preventDefault();
    const tugasId = $('#pilih-tugas').val();
    const file = $('#file-jawaban')[0].files[0];

    if(!tugasId){
      toast('Pilih tugas terlebih dahulu!', 'warn');
      return;
    }
    if(!file){
      toast('Pilih file jawaban yang ingin diunggah!', 'warn');
      return;
    }

    toast('Sedang mengunggah...', 'info');
    
    setTimeout(()=> {
      let tugasData = DB.tugas();
      const index = tugasData.findIndex(t => t.id === tugasId);
      
      if(index !== -1){
        tugasData[index].status = 'menunggu';
        DB.saveTugas(tugasData);
      }

      toast('Tugas berhasil dikumpulkan!', 'ok');
      renderTugas(); // Render ulang secara instan tanpa reload
      $('#form-kumpul-tugas')[0].reset();
    }, 1200);
  });

  // 2. Absen via Kode
  $('#form-absen').on('submit', function(e){
    e.preventDefault();
    const kode = $('#kode-absen').val().trim().toUpperCase();
    
    if(kode.length < 6){
      toast('Kode absen harus 6 digit!', 'warn');
      return;
    }

    if(kode === 'A7B9X2' || kode === 'MTK123'){
      let absensiData = DB.absensi();
      
      absensiData.unshift({
        id: 'A' + Date.now(),
        tanggal: new Date().toISOString().split('T')[0],
        mapel: 'Matematika',
        status: 'Hadir'
      });
      
      DB.saveAbsensi(absensiData);
      toast('Absensi berhasil dicatat!', 'ok');
      renderAbsensi(); // Render ulang secara instan tanpa reload
      $('#kode-absen').val('');
    } else {
      toast('Kode absen tidak valid atau sesi sudah ditutup.', 'no');
    }
  });

  /* ---------- 3. Preview Materi ---------- */
  function bukaPreview(judul, kontenHTML){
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
      if(e.target === this){
        $modal.removeClass('show');
        setTimeout(()=> $modal.remove(), 200);
      }
    });
  }

  $(document).on('click', '.btn-preview-pdf', function(e){
    e.preventDefault();
    bukaPreview($(this).data('judul'), `<img src="${$(this).data('img')}" style="max-height:600px">`);
  });

  $(document).on('click', '.btn-preview-video', function(e){
    e.preventDefault();
    const ytid = $(this).data('ytid');
    bukaPreview($(this).data('judul'), `<iframe src="https://www.youtube.com/embed/${ytid}?autoplay=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`);
  });

});