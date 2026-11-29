$(function(){
  if(!$('#form-buka-sesi').length) return;
  const user = requireLogin('guru');
  if(!user) return;

/* komentar: fungsi getWaktuLokal */
  function getWaktuLokal(){
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  }

  // kode acak 6 karakter
/* komentar: fungsi generateKodeUnik */
  function generateKodeUnik(){
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let k = '';
    for(let i = 0; i < 6; i++) k += chars.charAt(Math.floor(Math.random() * chars.length));
    return k;
  }

  // status sesi dihitung dari jam sekarang vs jam buka/tutup: Belum Dibuka, Aktif, Lewat Jam, atau Ditutup (manual)
/* komentar: fungsi renderSesi */
  function renderSesi(){
    const $tb = $('#tabel-sesi-body, #tabel-sesi tbody').first();
    if(!$tb.length) return;
    const data = DB.sesiAbsen().filter(s => s.guruId === user.id);
    $tb.empty();
    if(data.length === 0){
      $tb.append('<tr><td colspan="6" class="col-center mut">Belum ada sesi.</td></tr>');
      return;
    }
    data.forEach(s => {
      const absensiSesi = DB.absensi().filter(a => a.sesiId === s.id);
      const hadir = absensiSesi.filter(a => a.status === 'Hadir').length;
      const alpa  = absensiSesi.filter(a => a.status === 'Alpa').length;
      const totalSiswa = DB.users().filter(u => u.role === 'siswa' && u.kelas === s.kelas && u.status === 'aktif').length;

      const now = getWaktuLokal();
      const buka = `${s.tanggal}T${s.jamBuka}`;
      const tutup = `${s.tanggal}T${s.jamTutup}`;
      let statusBadge;
      if(s.status === 'tutup'){
        statusBadge = '<span class="bd no">Ditutup</span>';
      } else if(now < buka){
        statusBadge = '<span class="bd warn">Belum Dibuka</span>';
      } else if(now > tutup){
        statusBadge = '<span class="bd no">Lewat Jam</span>';
      } else {
        statusBadge = '<span class="bd ok">Aktif</span>';
      }

      const infoKehadiran = s.status === 'tutup' || now > tutup
        ? `<span style="color:var(--ok)">${hadir} Hadir</span> · <span style="color:var(--no)">${alpa} Alpa</span>`
        : `<b>${hadir}</b> / ${totalSiswa} siswa`;

      $tb.append(`<tr>
        <td>${tglID(s.tanggal)}<br><small class="mut">${s.jamBuka} - ${s.jamTutup}</small></td>
        <td>${esc(s.kelas)}</td>
        <td>${esc(s.mapel)}</td>
        <td class="col-center">${infoKehadiran}</td>
        <td class="col-center">${statusBadge}</td>
        <td class="col-center">
          <div style="display:inline-flex;gap:6px">
            <button class="btn kecil ghost btn-lihat-kode" data-id="${s.id}">Lihat Kehadiran</button>
            ${s.status === 'aktif'
              ? `<button class="btn kecil merah btn-tutup-sesi" data-id="${s.id}">Tutup</button>`
              : ''}
          </div>
        </td>
      </tr>`);
    });
  }
  renderSesi();

  $(document).on('submit', '#form-buka-sesi', function(e){
    e.preventDefault();
    const kelas = $('#sesi-kelas').val();
    const mapel = $('#sesi-mapel').val();
    const tgl = $('#sesi-tanggal').val();
    const jamBuka = $('#sesi-jam-buka').val();
    const jamTutup = $('#sesi-jam-tutup').val();

    if(!kelas || !mapel || !tgl || !jamBuka || !jamTutup){ toast('Lengkapi semua data!', 'warn'); return; }
    if(jamBuka >= jamTutup){ toast('Jam tutup harus lebih dari jam buka!', 'warn'); return; }

    // satu guru cuma boleh punya satu sesi aktif untuk kelas dan tanggal yang sama
    const bentrok = DB.sesiAbsen().find(s =>
      s.guruId === user.id && s.kelas === kelas && s.tanggal === tgl && s.status === 'aktif'
    );
    if(bentrok){ toast('Sudah ada sesi aktif di kelas & tanggal ini!', 'warn'); return; }

    const siswaKelas = DB.users().filter(u => u.role === 'siswa' && u.kelas === kelas && u.status === 'aktif');
    if(siswaKelas.length === 0){ toast('Tidak ada siswa aktif di kelas ini!', 'warn'); return; }

    // tiap siswa dapat kode sendiri dan ga boleh kembar dalam satu sesi (pakai Set buat ngecek)
    const kodeSiswa = {};
    const usedKode = new Set();
    siswaKelas.forEach(s => {
      let kode;
      do { kode = generateKodeUnik(); } while(usedKode.has(kode));
      usedKode.add(kode);
      kodeSiswa[s.id] = kode;
    });

    const sesiBaru = {
      id: 'SA' + Date.now(),
      guruId: user.id,
      kelas, mapel, tanggal: tgl,
      jamBuka, jamTutup,
      kodeSiswa,
      status: 'aktif'
    };

    let d = DB.sesiAbsen();
    d.unshift(sesiBaru);
    DB.saveSesiAbsen(d);
    DB.catatLog(`Buka sesi absen: ${mapel} - ${kelas} (${jamBuka}-${jamTutup})`);
    toast(`Sesi dibuka! Kode unik tampil otomatis di halaman absen ${siswaKelas.length} siswa.`, 'ok');

    this.reset();
    renderSesi();

    setTimeout(() => {
      $(`.btn-lihat-kode[data-id="${sesiBaru.id}"]`).trigger('click');
    }, 300);
  });

  // kalau sesi ditutup manual, siswa yang belum absen langsung dicatat Alpa
  $(document).on('click', '.btn-tutup-sesi', function(){
    const id = $(this).data('id');
    konfirmasi('Tutup sesi ini? Siswa yang belum absen akan otomatis ditandai ALPA.', () => {
      let d = DB.sesiAbsen();
      const i = d.findIndex(s => s.id === id);
      if(i === -1) return;

      const sesi = d[i];
      const siswaKelas = DB.users().filter(u => u.role === 'siswa' && u.kelas === sesi.kelas && u.status === 'aktif');
      const absensiSesi = DB.absensi().filter(a => a.sesiId === sesi.id);

      let dataAbsensi = DB.absensi();
      let jumlahAlpa = 0;
      siswaKelas.forEach(s => {
        const sudah = absensiSesi.find(a => a.siswaId === s.id);
        if(!sudah){
          dataAbsensi.unshift({
            id: 'AB' + Date.now() + '-' + s.id,
            sesiId: sesi.id,
            siswaId: s.id,
            tanggal: sesi.tanggal,
            mapel: sesi.mapel,
            status: 'Alpa',
            auto: true
          });
          jumlahAlpa++;
        }
      });
      DB.saveAbsensi(dataAbsensi);

      d[i].status = 'tutup';
      DB.saveSesiAbsen(d);
      DB.catatLog(`Tutup sesi: ${sesi.mapel} - ${sesi.kelas} (${jumlahAlpa} alpa)`);
      toast(`Sesi ditutup! ${jumlahAlpa} siswa ditandai Alpa.`, 'ok');
      renderSesi();
    });
  });

  $(document).on('click', '.btn-lihat-kode', function(){
    const id = $(this).data('id');
    const sesi = DB.sesiAbsen().find(s => s.id === id);
    if(!sesi) return;

    const siswaKelas = DB.users().filter(u => u.role === 'siswa' && u.kelas === sesi.kelas && u.status === 'aktif');
    const absensi = DB.absensi().filter(a => a.sesiId === sesi.id);

    const now = getWaktuLokal();
    const buka = `${sesi.tanggal}T${sesi.jamBuka}`;
    const tutup = `${sesi.tanggal}T${sesi.jamTutup}`;
    let statusSesi;
    if(sesi.status === 'tutup') statusSesi = 'Ditutup';
    else if(now < buka) statusSesi = 'Belum Dibuka';
    else if(now > tutup) statusSesi = 'Lewat Jam';
    else statusSesi = 'Aktif';

    let html = '';
    if(siswaKelas.length === 0){
      html = '<tr><td colspan="4" class="col-center mut">Tidak ada siswa.</td></tr>';
    } else {
      siswaKelas.forEach(s => {
        const kode = sesi.kodeSiswa && sesi.kodeSiswa[s.id] ? sesi.kodeSiswa[s.id] : '-';
        const sudah = absensi.find(a => a.siswaId === s.id);
        let status = '<span class="bd warn">Belum</span>';
        let aksi = '-';

        if(sudah){
          if(sudah.status === 'Hadir') status = '<span class="bd ok">Hadir</span>';
          else if(sudah.status === 'Izin') status = '<span class="bd warn">Izin</span>';
          else if(sudah.status === 'Sakit') status = '<span class="bd info">Sakit</span>';
          else if(sudah.status === 'Alpa') status = '<span class="bd no">Alpa</span>';
          else status = `<span class="bd">${sudah.status}</span>`;

          if((sudah.status === 'Izin' || sudah.status === 'Sakit') && sudah.bukti){
            aksi = `<button class="btn kecil ghost btn-lihat-bukti" data-id="${sudah.id}">Lihat Bukti</button>`;
          }
        }

        html += `<tr>
          <td><strong>${esc(s.nama)}</strong></td>
          <td class="col-center">
            <code style="font-size:15px;font-weight:700;letter-spacing:2px;color:var(--pri);background:var(--pri-2);padding:4px 10px;border-radius:6px">${kode}</code>
            <button class="btn kecil ghost btn-salin-kode" data-kode="${kode}" title="Salin Kode" style="padding:4px 8px; margin-left:4px; font-size:11px">Salin</button>
          </td>
          <td class="col-center">${status}</td>
          <td class="col-center">${aksi}</td>
        </tr>`;
      });
    }

    const $m = $(`<div class="modal-overlay show">
      <div class="modal-box" style="max-width:600px;max-height:85vh;overflow-y:auto">
        <h3>Kehadiran: ${esc(sesi.mapel)}</h3>
        <p class="mut" style="font-size:12px;margin-bottom:16px">
          ${esc(sesi.kelas)} | ${tglID(sesi.tanggal)} | ${sesi.jamBuka} - ${sesi.jamTutup} | ${statusSesi}
        </p>
        <div class="info-box" style="margin-bottom:16px">
          <div style="font-size:12px">Setiap siswa punya kode unik yang <b>tampil otomatis</b> di halaman Absen mereka. Anda tidak perlu membagikan kode; kolom ini hanya untuk pencocokan.</div>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Nama Siswa</th><th class="col-center">Kode</th><th class="col-center">Status</th><th class="col-center">Aksi</th></tr></thead>
            <tbody>${html}</tbody>
          </table>
        </div>
        <div class="modal-actions" style="margin-top:16px">
          <button type="button" class="btn ghost" data-tutup>Tutup</button>
        </div>
      </div>
    </div>`);
    $('body').append($m);
    $m.on('click', '[data-tutup]', () => $m.remove());
    $m.on('click', function(e){ if(e.target === this) $m.remove(); });
  });

  $(document).on('click', '.btn-salin-kode', function(){
    const kode = $(this).data('kode');
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(kode);
      toast(`Kode ${kode} disalin ke clipboard!`, 'ok');
    } else {
      toast(`Kode: ${kode}`, 'info');
    }
  });

  $(document).on('click', '.btn-lihat-bukti', function(){
    const id = $(this).data('id');
    const absen = DB.absensi().find(a => a.id === id);
    if(!absen){ toast('Data tidak ditemukan!', 'no'); return; }

    const siswa = DB.users().find(u => u.id === absen.siswaId);
    const warna = absen.status === 'Izin' ? 'warn' : 'info';

    const $m = $(`<div class="modal-overlay show" style="z-index:9999">
      <div class="modal-box" style="max-width:500px">
        <h3>Bukti Kehadiran (${absen.status})</h3>
        <p class="mut" style="font-size:12px; margin-bottom:16px">
          ${siswa ? siswa.nama : 'Siswa'} | ${esc(absen.mapel)} | ${tglID(absen.tanggal)}
        </p>
        <div class="info-box ${warna}" style="margin-bottom:16px">
          <div><b>Alasan:</b> ${absen.alasan || '-'}</div>
        </div>
        <p style="font-weight:600; margin-bottom:8px">Berkas Bukti:</p>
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
