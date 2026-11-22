/* =========================================================
   kepala-js/dashboard.js — Logic halaman dashboard kepala
   ========================================================= */
$(function(){
  if(!$('#stat-siswa-aktif').length) return;
  const user = requireLogin('kepala');
  if(!user) return;

  const users = DB.users();

  // ===== STATISTIK =====
  const siswaAktif = users.filter(u => u.role === 'siswa' && u.status === 'aktif').length;
  const guru = users.filter(u => u.role === 'guru').length;
  const validasiMenunggu = DB.validasi().filter(v => v.status === 'menunggu').length;

  const nilaiDivalidasi = DB.nilai().filter(n => n.divalidasi === true);
  const rataNilai = nilaiDivalidasi.length > 0
    ? Math.round(nilaiDivalidasi.reduce((a, b) => a + Number(b.nilai), 0) / nilaiDivalidasi.length)
    : 0;

  $('#stat-siswa-aktif').text(siswaAktif);
  $('#stat-guru').text(guru);
  $('#stat-rata-nilai').text(rataNilai);
  $('#stat-menunggu-validasi').text(validasiMenunggu);

  // ===== PERLU DIVALIDASI =====
  const $perlu = $('#perlu-validasi-kepala');
  if($perlu.length){
    const validasi = DB.validasi().filter(v => v.status === 'menunggu');

    if($('#cnt-perlu-validasi').length){
      $('#cnt-perlu-validasi').text(validasi.length);
    }

    $perlu.empty();
    if(validasi.length === 0){
      $perlu.append('<p class="mut" style="font-size:12px;padding:12px">Tidak ada yang perlu divalidasi.</p>');
    } else {
      validasi.slice(0, 5).forEach(v => {
        const guru = DB.users().find(u => u.id === v.guruId);
        const namaGuru = guru ? guru.nama : 'Guru';

        $perlu.append(`
          <div class="activity-item">
            <div class="act-av" style="background:#fef3c7;color:#d97706">V</div>
            <div class="act-body">
              <p><b>Nilai — ${esc(v.kelas)}</b></p>
              <small>Diajukan ${esc(namaGuru)} · ${v.mapel || ''}</small>
            </div>
            <a class="btn kecil" href="validasi-nilai.html?id=${v.id}" style="margin-left:auto;align-self:center">Validasi</a>
          </div>
        `);
      });
    }
  }

  // ===== KEHADIRAN PAKET =====
  const $kehadiran = $('#kehadiran-paket-container');
  if($kehadiran.length){
    $kehadiran.empty();
    const paketList = [
      { nama: 'Paket B', label: 'SMP', filter: 'Paket B' },
      { nama: 'Paket C', label: 'SMA', filter: 'Paket C' }
    ];

    paketList.forEach(p => {
      const siswaPaket = users.filter(u => u.role === 'siswa' && u.kelas && u.kelas.includes(p.filter));
      const idsSiswa = siswaPaket.map(s => s.id);
      const absensiPaket = DB.absensi().filter(a => idsSiswa.includes(a.siswaId));
      const hadirPaket = absensiPaket.filter(a => a.status === 'Hadir').length;
      const persenHadir = absensiPaket.length > 0 ? Math.round((hadirPaket / absensiPaket.length) * 100) : 0;

      $kehadiran.append(`
        <div class="bar" style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
          <span style="min-width:80px;font-size:13px;font-weight:600">${esc(p.nama)}</span>
          <div style="flex:1;height:8px;background:var(--b);border-radius:99px;overflow:hidden">
            <i style="display:block;height:100%;background:var(--pri);border-radius:99px;width:${persenHadir}%"></i>
          </div>
          <b style="min-width:40px;text-align:right;font-size:13px;color:var(--pri)">${persenHadir}%</b>
        </div>
      `);
    });
  }

  // ===== NILAI PER MAPEL =====
  const $nilai = $('#nilai-mapel-container');
  if($nilai.length){
    $nilai.empty();

    const mapelMap = {};
    nilaiDivalidasi.forEach(n => {
      if(!mapelMap[n.mapel]) mapelMap[n.mapel] = [];
      mapelMap[n.mapel].push(Number(n.nilai));
    });

    const mapelList = Object.keys(mapelMap).slice(0, 8);

    if(mapelList.length === 0){
      $nilai.append('<p class="mut" style="font-size:12px;padding:12px;grid-column:1/-1">Belum ada nilai divalidasi.</p>');
    } else {
      mapelList.forEach(mapel => {
        const nilaiArr = mapelMap[mapel];
        const rata = Math.round(nilaiArr.reduce((a, b) => a + b, 0) / nilaiArr.length);

        $nilai.append(`
          <div class="bar" style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
            <span style="min-width:120px;font-size:13px;font-weight:600">${mapel}</span>
            <div style="flex:1;height:8px;background:var(--b);border-radius:99px;overflow:hidden">
              <i style="display:block;height:100%;background:var(--pri);border-radius:99px;width:${rata}%"></i>
            </div>
            <b style="min-width:40px;text-align:right;font-size:13px;color:var(--pri)">${rata}%</b>
          </div>
        `);
      });
    }
  }
});