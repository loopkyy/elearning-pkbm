/* =========================================================
   admin-js/dashboard.js — Logic halaman dashboard admin
   ========================================================= */
$(function(){
  if(!$('#stat-guru').length) return;
  const user = requireLogin('admin');
  if(!user) return;

  const users = DB.users();

  // ===== STATISTIK =====
  const guru = users.filter(u => u.role === 'guru').length;
  const siswaAktif = users.filter(u => u.role === 'siswa' && u.status === 'aktif').length;
  const paketC = users.filter(u => u.role === 'siswa' && u.kelas && u.kelas.includes('Paket C')).length;

  const absensiGuru = DB.absensiGuru();
  const hadirGuru = absensiGuru.filter(a => a.status === 'hadir').length;
  const persenKehadiran = absensiGuru.length > 0 ? Math.round((hadirGuru / absensiGuru.length) * 100) : 0;

  $('#stat-guru').text(guru);
  $('#stat-siswa-aktif').text(siswaAktif);
  $('#stat-kehadiran').text(persenKehadiran + '%');
  $('#stat-paket-c').text(paketC);

  // ===== AKTIVITAS HARI INI =====
  const $hariIni = $('#aktivitas-hari-ini');
  if($hariIni.length){
    $hariIni.empty();
    const hariIni = tglLokal();
    const sesiHariIni = DB.sesiAbsen().filter(s => s.tanggal === hariIni).length;
    const siswaPending = users.filter(u => u.role === 'siswa' && u.status === 'pending').length;

    $hariIni.append(`
      <div class="activity-item">
        <div class="act-av" style="background:var(--pri-2);color:var(--pri)">${sesiHariIni}</div>
        <div class="act-body"><p><b>${sesiHariIni} sesi absen</b> hari ini</p><small>Terpantau di sistem</small></div>
      </div>
      <div class="activity-item">
        <div class="act-av" style="background:#d1fae5;color:#10b981"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg></div>
        <div class="act-body"><p><b>${siswaAktif} siswa aktif</b> terdaftar</p><small>Siap mengikuti pelajaran</small></div>
      </div>
      ${siswaPending > 0 ? `
        <div class="activity-item">
          <div class="act-av" style="background:#fef3c7;color:#d97706">!</div>
          <div class="act-body"><p><b>${siswaPending} siswa pending</b></p><small>Menunggu aktivasi akun</small></div>
        </div>
      ` : ''}
    `);
  }

  // ===== AKTIVITAS TERBARU =====
  const $terbaru = $('#aktivitas-terbaru');
  if($terbaru.length){
    $terbaru.empty();
    const logs = DB.logs().slice(0, 3);
    if(logs.length === 0){
      $terbaru.append('<p class="mut" style="font-size:12px;padding:12px">Belum ada aktivitas.</p>');
    } else {
      logs.forEach(l => {
        const inisial = l.nama.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase();
        let warna = 'var(--pri-2);color:var(--pri)';
        if(l.role === 'siswa') warna = '#d1fae5;color:#10b981';
        else if(l.role === 'admin') warna = '#fef3c7;color:#d97706';

        $terbaru.append(`
          <div class="activity-item">
            <div class="act-av" style="background:${warna}">${inisial}</div>
            <div class="act-body">
              <p><b>${esc(l.nama)}</b> ${esc(l.aksi)}</p>
              <small>${tglID(l.tanggal)}</small>
            </div>
          </div>
        `);
      });
    }
  }

  // ===== RINGKASAN PAKET =====
  const $paket = $('#ringkasan-paket');
  if($paket.length){
    $paket.empty();
    const paketList = [
      { nama: 'Paket B', kode: 'b', label: 'SMP', filter: 'Paket B' },
      { nama: 'Paket C', kode: 'c', label: 'SMA', filter: 'Paket C' }
    ];

    paketList.forEach(p => {
      const siswaPaket = users.filter(u => u.role === 'siswa' && u.kelas && u.kelas.includes(p.filter));
      const guruPaket = users.filter(u => u.role === 'guru' && u.mengajar && u.mengajar.some(m => m.kelas && m.kelas.includes(p.filter)));

      const idsSiswa = siswaPaket.map(s => s.id);
      const absensiPaket = DB.absensi().filter(a => idsSiswa.includes(a.siswaId));
      const hadirPaket = absensiPaket.filter(a => a.status === 'Hadir').length;
      const persenHadir = absensiPaket.length > 0 ? Math.round((hadirPaket / absensiPaket.length) * 100) : 0;

      $paket.append(`
        <div class="kelas-card">
          <div class="kelas-head"><h3>${esc(p.nama)}</h3><span class="kelas-tag ${p.kode}">${p.label}</span></div>
          <div class="kelas-meta"><p>${siswaPaket.length} siswa · ${guruPaket.length} guru</p></div>
          <div class="pg-row"><span>Kehadiran rata-rata</span><b>${persenHadir}%</b></div>
          <div class="pg"><i style="--w:${persenHadir}%"></i></div>
        </div>
      `);
    });
  }

  // ===== SETTING SEMESTER AKADEMIK =====
  const $adminSem = $('#admin-select-semester');
  if($adminSem.length){
    const semAktif = DB.semesterAktif();
    $adminSem.empty();
    DB.daftarSemester().forEach(s => {
      const isSel = s === semAktif ? 'selected' : '';
      $adminSem.append(`<option value="${s}" ${isSel}>${s}${s === semAktif ? ' (Aktif Saat Ini)' : ''}</option>`);
    });

    $(document).on('click', '#btn-simpan-semester', function(){
      const terpilih = $('#admin-select-semester').val();
      if(!terpilih) return;
      DB.saveSemesterAktif(terpilih);
      DB.catatLog(`Admin menetapkan semester aktif: ${terpilih}`);
      toast(`Semester akademik aktif berhasil diubah ke: ${terpilih}!`, 'ok');
      setTimeout(() => window.location.reload(), 1000);
    });
  }

  // ===== BACKUP DATA (JSON) =====
  $(document).on('click', '#btn-backup-data', function(){
    const data = DB.backupAll();
    const str = JSON.stringify(data, null, 2);
    const blob = new Blob([str], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const d = new Date();
    const stamp = d.getFullYear() + String(d.getMonth()+1).padStart(2,'0') + String(d.getDate()).padStart(2,'0') + '_' + String(d.getHours()).padStart(2,'0') + String(d.getMinutes()).padStart(2,'0');
    a.href = url;
    a.download = `backup_pkbm_alimmutamad_${stamp}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast('Cadangan data berhasil diunduh (JSON)!', 'ok');
  });

  // ===== RESTORE DATA (JSON) =====
  $(document).on('change', '#input-restore-file', function(e){
    const file = e.target.files[0];
    if(!file) return;

    const reader = new FileReader();
    reader.onload = function(evt){
      try {
        const parsed = JSON.parse(evt.target.result);
        konfirmasi('Yakin ingin memulihkan data dari file ini? Seluruh data saat ini akan ditimpa dengan data cadangan.', () => {
          DB.restoreAll(parsed);
          DB.catatLog(`Restore database dari file: ${file.name}`);
          toast('Data berhasil dipulihkan! Memuat ulang...', 'ok');
          setTimeout(() => window.location.reload(), 1200);
        });
      } catch(err) {
        toast('Gagal memulihkan: Format file JSON tidak valid!', 'no');
      }
    };
    reader.readAsText(file);
    $(this).val('');
  });

  // ===== RESET KE DATA AWAL (SEED) =====
  $(document).on('click', '#btn-reset-seed', function(){
    konfirmasi('PERINGATAN: Yakin ingin mereset seluruh data kembali ke kondisi awal (SEED)? Semua data buatan baru akan hilang.', () => {
      DB.resetToSeed();
      DB.catatLog('Reset sistem ke data SEED awal');
      toast('Sistem berhasil direset ke data awal! Memuat ulang...', 'ok');
      setTimeout(() => window.location.reload(), 1200);
    });
  });
});