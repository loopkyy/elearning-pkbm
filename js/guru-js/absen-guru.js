/* =========================================================
   guru-js/absen-guru.js — Logic halaman absen guru
   ========================================================= */
$(function(){
  if(!$('#form-absen-guru').length) return;
  const user = requireLogin('guru');
  if(!user) return;

  if($('#absen-tanggal').length){
    $('#absen-tanggal').val(tglLokal());
  }

  $(document).on('change', '#absen-status', function(){
    const status = $(this).val();
    if(status === 'izin' || status === 'sakit'){
      $('#bukti-wrapper').show();
    } else {
      $('#bukti-wrapper').hide();
      $('#absen-bukti').val('');
    }
  });

  function renderRiwayat(){
    const $tb = $('#tabel-riwayat-guru');
    if(!$tb.length) return;

    const data = DB.absensiGuru()
      .filter(a => a.guruId === user.id)
      .sort((a,b) => b.tanggal.localeCompare(a.tanggal));

    $tb.empty();
    if(data.length === 0){
      $tb.append('<tr><td colspan="4" class="col-center mut">Belum ada absensi.</td></tr>');
      return;
    }

    data.forEach(a => {
      let badge = 'ok';
      if(a.status === 'izin') badge = 'warn';
      else if(a.status === 'sakit') badge = 'info';
      else if(a.status === 'alpha') badge = 'no';

      const label = a.status.charAt(0).toUpperCase() + a.status.slice(1);

      $tb.append(`<tr>
        <td>${tglID(a.tanggal)}</td>
        <td class="col-center">${a.masuk || '-'}</td>
        <td class="col-center"><span class="bd ${badge}">${label}</span></td>
        <td class="col-center">${a.bukti ? `<button class="btn kecil ghost btn-lihat-bukti-guru" data-id="${a.id}">Lihat</button>` : '-'}</td>
      </tr>`);
    });
  }
  renderRiwayat();

  $(document).on('submit', '#form-absen-guru', function(e){
    e.preventDefault();
    const tgl = $('#absen-tanggal').val();
    const status = $('#absen-status').val();
    const fileInput = $('#absen-bukti')[0];
    const file = fileInput && fileInput.files[0];

    if(!tgl || !status){ toast('Lengkapi data!', 'warn'); return; }

    const sudah = DB.absensiGuru().find(a => a.guruId === user.id && a.tanggal === tgl);
    if(sudah){ toast('Anda sudah absen hari ini!', 'warn'); return; }

    if((status === 'izin' || status === 'sakit') && !file){
      toast('Upload bukti untuk Izin/Sakit!', 'warn'); return;
    }

    const now = new Date();
    let dataAbsen = DB.absensiGuru();
    dataAbsen.unshift({
      id: 'AG' + Date.now(),
      guruId: user.id,
      tanggal: tgl,
      status: status,
      masuk: status === 'hadir' ? `${String(now.getHours()).padStart(2,'0')}.${String(now.getMinutes()).padStart(2,'0')}` : null,
      pulang: null,
      bukti: file ? file.name : null
    });
    DB.saveAbsensiGuru(dataAbsen);
    DB.catatLog(`Absen guru: ${status}`);
    toast(`Absensi ${status} dicatat!`, 'ok');
    this.reset();
    $('#absen-tanggal').val(tglLokal());
    $('#bukti-wrapper').hide();
    renderRiwayat();
  });

  $(document).on('click', '.btn-lihat-bukti-guru', function(){
    const id = $(this).data('id');
    const absen = DB.absensiGuru().find(a => a.id === id);
    if(!absen){ toast('Data tidak ditemukan!', 'no'); return; }

    const $m = $(`<div class="modal-overlay show" style="z-index:9999">
      <div class="modal-box" style="max-width:500px">
        <h3>Bukti ${absen.status.charAt(0).toUpperCase() + absen.status.slice(1)}</h3>
        <p class="mut" style="font-size:12px; margin-bottom:16px">${tglID(absen.tanggal)}</p>
        <div style="padding:16px; background:var(--pri-2); border:1px solid var(--pri-l); border-radius:8px; text-align:center">
          <p style="margin-bottom:12px"><b>${absen.bukti || '(Tidak ada file)'}</b></p>
          <button class="btn kecil" data-toast-file="${esc(absen.bukti)}">Buka Berkas</button>
        </div>
        <div class="modal-actions" style="margin-top:16px">
          <button type="button" class="btn" data-tutup-bukti>Tutup</button>
        </div>
      </div>
    </div>`);
    $('body').append($m);
    $m.on('click', '[data-tutup-bukti]', () => $m.remove());
    $m.on('click', function(e){ if(e.target === this) $m.remove(); });
  });
});