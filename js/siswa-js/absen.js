$(function(){
  if(!$('#list-sesi-absen').length && !$('#tabel-riwayat').length) return;
  const user = requireLogin('siswa');
  if(!user) return;

/* komentar: fungsi getWaktuLokal */
  function getWaktuLokal() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  }

/* komentar: fungsi renderRiwayatAbsen */
  function renderRiwayatAbsen(){
    const $tb = $('#tabel-riwayat tbody');
    if(!$tb.length) return;

    const riwayat = DB.absensi()
      .filter(a => a.siswaId === user.id)
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

    $tb.empty();
    if(riwayat.length === 0){
      $tb.append('<tr><td colspan="3" class="col-center mut">Belum ada riwayat absensi.</td></tr>');
      return;
    }

    riwayat.forEach(a => {
      let badge = 'ok';
      if(a.status === 'Izin') badge = 'warn';
      else if(a.status === 'Sakit') badge = 'info';
      else if(a.status === 'Alpa') badge = 'no';

      $tb.append(`<tr>
        <td>${tglID(a.tanggal)}</td>
        <td>${a.mapel || '-'}</td>
        <td class="col-center"><span class="bd ${badge}">${a.status}</span></td>
      </tr>`);
    });
  }
  renderRiwayatAbsen();

  // yang tampil cuma sesi untuk kelas siswa ini. sebelum jam buka hanya info jamnya, begitu dibuka baru ada form absen
/* komentar: fungsi renderAbsenSiswa */
  function renderAbsenSiswa(){
    const $container = $('#list-sesi-absen');
    if(!$container.length) return;

    const now = getWaktuLokal();
    const semuaSesi = DB.sesiAbsen().filter(s => s.kelas === user.kelas && s.status === 'aktif');

    const sesiBuka = semuaSesi.filter(s => {
      const buka = `${s.tanggal}T${s.jamBuka}`;
      const tutup = `${s.tanggal}T${s.jamTutup}`;
      return now >= buka && now <= tutup;
    });

    const sesiBelum = semuaSesi.filter(s => {
      const buka = `${s.tanggal}T${s.jamBuka}`;
      return now < buka;
    });

    $container.empty();

    if(sesiBuka.length === 0 && sesiBelum.length === 0){
      $container.append(`
        <div class="card" style="text-align:center; padding:40px 20px">
          <div style="width:64px;height:64px;background:var(--bg);color:var(--t2);border-radius:50%;display:grid;place-items:center;margin:0 auto 16px">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          </div>
          <h3 style="margin-bottom:8px">Tidak Ada Sesi Absen Aktif</h3>
          <p class="mut" style="font-size:13px">Tunggu guru membuka sesi absensi.</p>
        </div>
      `);
      return;
    }

    sesiBuka.forEach(s => {
      // kode milik siswa yang lagi login, dibuat guru waktu sesi dibuka
      const kodeSaya = s.kodeSiswa && s.kodeSiswa[user.id] ? s.kodeSiswa[user.id] : null;
      if(!kodeSaya) return;

      const sudah = DB.absensi().find(a => a.sesiId === s.id && a.siswaId === user.id);

      if(sudah){
        let badge = 'ok', iconSvg = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--ok)" stroke-width="2"><path d="M20 6L9 17l-5-5"></path></svg>';
        if(sudah.status === 'Izin'){ badge = 'warn'; iconSvg = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--warn)" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>'; }
        else if(sudah.status === 'Sakit'){ badge = 'info'; iconSvg = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--pri)" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>'; }
        else if(sudah.status === 'Alpa'){ badge = 'no'; iconSvg = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--no)" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>'; }

        $container.append(`
          <div class="card" style="padding:32px 20px; text-align:center">
            <div style="width:64px;height:64px;background:var(--bg);border-radius:50%;display:grid;place-items:center;margin:0 auto 16px;">
              ${iconSvg}
            </div>
            <h3 style="margin-bottom:4px; color:var(--n)">${esc(s.mapel)}</h3>
            <p class="mut" style="font-size:13px; margin-bottom:16px">${esc(s.kelas)} · ${tglID(s.tanggal)}</p>
            <div class="info-box ${badge}" style="display:inline-flex; align-items:center; gap:8px; padding:12px 20px">
              <b>Anda sudah tercatat — ${sudah.status}</b>
            </div>
            ${sudah.bukti ? `<p class="mut" style="font-size:12px; margin-top:12px">Bukti: ${esc(sudah.bukti)}</p>` : ''}
            ${sudah.alasan ? `<p class="mut" style="font-size:12px; margin-top:4px">Alasan: ${esc(sudah.alasan)}</p>` : ''}
          </div>
        `);
        return;
      }

      $container.append(`
        <div class="card" style="padding:32px 20px; border:2px solid var(--pri)">
          <div style="text-align:center; margin-bottom:20px">
            <h3 style="margin-bottom:4px; color:var(--n)">${esc(s.mapel)}</h3>
            <p class="mut" style="font-size:13px">
              ${esc(s.kelas)} · ${tglID(s.tanggal)}<br>
              <small>Jam buka: ${s.jamBuka} - ${s.jamTutup}</small>
            </p>
          </div>

          <div style="display:flex; gap:8px; margin-bottom:20px; justify-content:center; flex-wrap:wrap">
            <button class="btn kecil tab-absen aktif" data-tab="hadir" data-sesi="${s.id}" style="padding:10px 20px">Hadir</button>
            <button class="btn kecil o tab-absen" data-tab="izin" data-sesi="${s.id}" style="padding:10px 20px">Izin</button>
            <button class="btn kecil ghost tab-absen" data-tab="sakit" data-sesi="${s.id}" style="padding:10px 20px; border-color:var(--warn); color:var(--warn)">Sakit</button>
          </div>

          <div class="panel-absen" data-panel="hadir" data-sesi="${s.id}">
            <div style="text-align:center; padding:24px 20px; background:var(--pri-2); border-radius:12px; max-width:440px; margin:0 auto">
              <p style="font-size:14px; font-weight:700; color:var(--n); margin-bottom:6px">Kode Kehadiran Anda</p>
              <p class="mut" style="font-size:12px; margin-bottom:16px">Kode ini khusus untuk Anda pada sesi ini. Klik tombol di bawah untuk konfirmasi hadir.</p>
              <div style="margin-bottom:16px">
                <code style="display:inline-block; font-size:28px; font-weight:800; letter-spacing:8px; font-family:monospace; color:var(--pri); background:#fff; padding:10px 20px; border:2px solid var(--pri-l); border-radius:10px">${esc(kodeSaya)}</code>
              </div>
              <button class="btn btn-absen-kode" data-id="${s.id}" data-status="Hadir" style="padding:12px 32px">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>
                Absen Sekarang
              </button>
            </div>
          </div>

          <div class="panel-absen" data-panel="izin" data-sesi="${s.id}" style="display:none">
            <div style="padding:20px; background:#fef3c7; border-radius:12px">
              <p style="font-size:13px; font-weight:600; color:#92400e; margin-bottom:12px">Form Pengajuan Izin</p>
              <label style="display:block; margin-bottom:12px">
                <span style="font-size:13px; font-weight:600; color:var(--n)">Alasan Izin</span>
                <textarea class="input-alasan" data-sesi="${s.id}" rows="3" placeholder="Contoh: Ada acara keluarga..." style="width:100%; margin-top:4px; padding:10px; border:1px solid var(--b); border-radius:8px; font-family:inherit; font-size:14px"></textarea>
              </label>
              <label style="display:block; margin-bottom:12px">
                <span style="font-size:13px; font-weight:600; color:var(--n)">Upload Bukti (Foto Surat Izin)</span>
                <input type="file" class="input-bukti" data-sesi="${s.id}" data-tipe="Izin" accept="image/*" style="display:block; margin-top:4px; font-size:13px">
              </label>
              <button class="btn o btn-absen-bukti" data-id="${s.id}" data-status="Izin" style="padding:12px 40px">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                Kirim Izin
              </button>
            </div>
          </div>

          <div class="panel-absen" data-panel="sakit" data-sesi="${s.id}" style="display:none">
            <div style="padding:20px; background:var(--pri-2); border-radius:12px">
              <p style="font-size:13px; font-weight:600; color:var(--pri-d); margin-bottom:12px">Form Keterangan Sakit</p>
              <label style="display:block; margin-bottom:12px">
                <span style="font-size:13px; font-weight:600; color:var(--n)">Keterangan Sakit</span>
                <textarea class="input-alasan" data-sesi="${s.id}" rows="3" placeholder="Contoh: Demam, flu..." style="width:100%; margin-top:4px; padding:10px; border:1px solid var(--b); border-radius:8px; font-family:inherit; font-size:14px"></textarea>
              </label>
              <label style="display:block; margin-bottom:12px">
                <span style="font-size:13px; font-weight:600; color:var(--n)">Upload Bukti (Foto Surat Dokter)</span>
                <input type="file" class="input-bukti" data-sesi="${s.id}" data-tipe="Sakit" accept="image/*" style="display:block; margin-top:4px; font-size:13px">
              </label>
              <button class="btn ghost btn-absen-bukti" data-id="${s.id}" data-status="Sakit" style="padding:12px 40px; border-color:var(--warn); color:var(--warn)">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                Kirim Sakit
              </button>
            </div>
          </div>
        </div>
      `);
    });

    sesiBelum.forEach(s => {
      $container.append(`
        <div class="card" style="padding:24px; text-align:center; background:var(--bg)">
          <h4 style="margin-bottom:8px; color:var(--t)">${esc(s.mapel)}</h4>
          <p class="mut" style="font-size:13px">
            ${esc(s.kelas)} · ${tglID(s.tanggal)}<br>
            <span class="bd warn" style="margin-top:8px">Dibuka jam ${s.jamBuka}</span>
          </p>
        </div>
      `);
    });
  }
  renderAbsenSiswa();

  $(document).on('click', '.tab-absen', function(){
    const tab = $(this).data('tab');
    const sesiId = $(this).data('sesi');

    $(`.tab-absen[data-sesi="${sesiId}"]`).removeClass('aktif');
    $(this).addClass('aktif');

    $(`.panel-absen[data-sesi="${sesiId}"]`).hide();
    $(`.panel-absen[data-panel="${tab}"][data-sesi="${sesiId}"]`).show();
  });

  // absen Hadir. dicek satu-satu: belum pernah absen, masih dalam jam sesi, sesi belum ditutup, dan kodenya ada
  $(document).on('click', '.btn-absen-kode', function(){
    const sesiId = $(this).data('id');
    const statusAbsen = $(this).data('status');
    const sesi = DB.sesiAbsen().find(s => s.id === sesiId);
    if(!sesi){ toast('Sesi tidak ditemukan!', 'no'); return; }

    const sudah = DB.absensi().find(a => a.sesiId === sesiId && a.siswaId === user.id);
    if(sudah){ toast('Anda sudah tercatat di sesi ini!', 'warn'); renderAbsenSiswa(); return; }

    const now = getWaktuLokal();
    const buka = `${sesi.tanggal}T${sesi.jamBuka}`;
    const tutup = `${sesi.tanggal}T${sesi.jamTutup}`;
    if(now < buka){ toast(`Sesi belum dibuka. Buka jam ${sesi.jamBuka}.`, 'warn'); return; }
    if(now > tutup){ toast(`Sesi sudah lewat jam tutup (${sesi.jamTutup}).`, 'no'); return; }
    if(sesi.status === 'tutup'){ toast('Sesi sudah ditutup.', 'no'); return; }

    const kodeSaya = (sesi.kodeSiswa && sesi.kodeSiswa[user.id]) || '';
    if(!kodeSaya){ toast('Kode kehadiran Anda belum tersedia. Hubungi guru.', 'no'); return; }

    let dataAbsen = DB.absensi();
    dataAbsen.unshift({
      id: 'AB' + Date.now(),
      sesiId: sesi.id,
      siswaId: user.id,
      tanggal: sesi.tanggal,
      mapel: sesi.mapel,
      status: statusAbsen,
      kode: kodeSaya
    });
    DB.saveAbsensi(dataAbsen);
    DB.catatLog(`Absen ${statusAbsen}: ${sesi.mapel}`);

    toast(`Tercatat: ${statusAbsen} - ${sesi.mapel}`, 'ok');
    renderAbsenSiswa();
    renderRiwayatAbsen();
  });

  // Izin/Sakit wajib isi alasan dan pilih file bukti. yang disimpan cuma nama filenya
  $(document).on('click', '.btn-absen-bukti', function(){
    const sesiId = $(this).data('id');
    const statusAbsen = $(this).data('status');
    const sesi = DB.sesiAbsen().find(s => s.id === sesiId);
    if(!sesi){ toast('Sesi tidak ditemukan!', 'no'); return; }

    const sudah = DB.absensi().find(a => a.sesiId === sesiId && a.siswaId === user.id);
    if(sudah){ toast('Anda sudah tercatat di sesi ini!', 'warn'); renderAbsenSiswa(); return; }

    const alasan = $(`.input-alasan[data-sesi="${sesiId}"]`).val().trim();
    const fileInput = $(`.input-bukti[data-sesi="${sesiId}"][data-tipe="${statusAbsen}"]`)[0];
    const file = fileInput && fileInput.files[0];

    if(!alasan){ toast('Isi alasan dulu!', 'warn'); return; }
    if(!file){ toast('Upload bukti dulu!', 'warn'); return; }

    const now = getWaktuLokal();
    const buka = `${sesi.tanggal}T${sesi.jamBuka}`;
    const tutup = `${sesi.tanggal}T${sesi.jamTutup}`;
    if(now < buka){ toast(`Sesi belum dibuka. Buka jam ${sesi.jamBuka}.`, 'warn'); return; }
    if(now > tutup){ toast(`Sesi sudah lewat jam tutup (${sesi.jamTutup}).`, 'no'); return; }
    if(sesi.status === 'tutup'){ toast('Sesi sudah ditutup.', 'no'); return; }

    let dataAbsen = DB.absensi();
    dataAbsen.unshift({
      id: 'AB' + Date.now(),
      sesiId: sesi.id,
      siswaId: user.id,
      tanggal: sesi.tanggal,
      mapel: sesi.mapel,
      status: statusAbsen,
      alasan: alasan,
      bukti: file.name,
      buktiTipe: file.type
    });
    DB.saveAbsensi(dataAbsen);
    DB.catatLog(`Absen ${statusAbsen}: ${sesi.mapel} - ${alasan}`);

    toast(`Tercatat: ${statusAbsen} - ${sesi.mapel}`, 'ok');
    renderAbsenSiswa();
    renderRiwayatAbsen();
  });
});
