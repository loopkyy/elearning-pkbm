/* =========================================================
   guru-js/dashboard.js — Logic halaman dashboard guru
   ========================================================= */
$(function(){
  if(!$('#kelas-container').length) return;
  const user = requireLogin('guru');
  if(!user) return;

  const mengajar = user.mengajar || [];

  // ===== STATISTIK =====
  const jumlahKelas = new Set(mengajar.map(m => m.kelas)).size;
  $('#stat-jumlah-kelas').text(jumlahKelas);

  const tugasGuru = DB.tugas().filter(t => t.guruId === user.id);
  const tugasIds = tugasGuru.map(t => t.id);
  const jawabanTugasBelum = DB.jawaban().filter(j =>
    tugasIds.includes(j.tugasId) && j.status === 'menunggu'
  );

  const ujianGuru = DB.ujian().filter(u => u.guruId === user.id);
  const ujianIds = ujianGuru.map(u => u.id);
  const jawabanUjianBelum = DB.jawabanUjian().filter(j =>
    ujianIds.includes(j.ujianId) && j.status === 'menunggu'
  );

  const totalBelumDinilai = jawabanTugasBelum.length + jawabanUjianBelum.length;
  $('#stat-tugas-belum-dinilai').text(totalBelumDinilai);

  const kelasGuru = [...new Set(mengajar.map(m => m.kelas))];
  const nilaiSiswaGuru = DB.nilai().filter(n =>
    kelasGuru.includes(n.kelas) && n.divalidasi === true
  );
  const rataSiswa = nilaiSiswaGuru.length > 0
    ? Math.round(nilaiSiswaGuru.reduce((a, b) => a + Number(b.nilai), 0) / nilaiSiswaGuru.length)
    : 0;
  $('#stat-rata-siswa').text(rataSiswa);

  const absensiGuru = DB.absensiGuru().filter(a => a.guruId === user.id);
  const hadirGuru = absensiGuru.filter(a => a.status === 'hadir').length;
  const persenHadirGuru = absensiGuru.length > 0
    ? Math.round((hadirGuru / absensiGuru.length) * 100)
    : 0;
  $('#stat-kehadiran-guru').text(persenHadirGuru + '%');

  // ===== KELAS YANG DIAMPU =====
  const $wrap = $('#kelas-container');
  $wrap.empty();
  if(mengajar.length === 0){
    $wrap.append('<p class="mut">Belum ada kelas yang diampu.</p>');
    return;
  }

  mengajar.forEach(m => {
    const jmlSiswa = DB.users().filter(u => u.role==='siswa' && u.kelas===m.kelas).length;
    $wrap.append(`<div class="kelas-card">
      <div class="kelas-head"><h3>${esc(m.kelas)}</h3><span class="kelas-tag b">${esc(m.mapel)}</span></div>
      <div class="kelas-meta"><p>${jmlSiswa} siswa</p></div>
      <a class="btn kecil ghost" href="tugas.html" style="margin-top:auto">Beri Tugas</a>
    </div>`);
  });

  // ===== JADWAL HARI INI =====
  function renderJadwalGuru(){
    const $hariIni = $('#jadwal-hari-ini-guru');
    if(!$hariIni.length) return;

    const namaHari = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
    const hariIni = namaHari[new Date().getDay()];

    if($('#hari-ini-guru').length) $('#hari-ini-guru').text(hariIni);

    const jadwalGuru = DB.jadwal().filter(j => j.guruId === user.id);
    const jadwalHariIni = jadwalGuru.filter(j => j.hari === hariIni);
    jadwalHariIni.sort((a, b) => a.jamMulai.localeCompare(b.jamMulai));

    $hariIni.empty();

    if(jadwalHariIni.length === 0){
      $hariIni.append(`<div class="empty" style="padding:20px"><p class="mut" style="font-size:13px">Tidak ada jadwal mengajar hari ${hariIni}.</p></div>`);
      return;
    }

    jadwalHariIni.forEach(j => {
      const now = new Date();
      const jamNow = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
      const sedangBerlangsung = jamNow >= j.jamMulai && jamNow <= j.jamSelesai;

      const inisial = j.mapel.charAt(0).toUpperCase();
      const bgColor = sedangBerlangsung ? '#d1fae5' : 'var(--pri-2)';
      const textColor = sedangBerlangsung ? '#10b981' : 'var(--pri)';

      $hariIni.append(`
        <div class="activity-item">
          <div class="act-av" style="background:${bgColor};color:${textColor}">${inisial}</div>
          <div class="act-body">
            <p><b>${esc(j.mapel)}</b> — ${esc(j.kelas)}</p>
            <small>${j.jamMulai} - ${j.jamSelesai} ${sedangBerlangsung ? '· <span style="color:#10b981;font-weight:600">Sedang berlangsung</span>' : ''}</small>
          </div>
        </div>
      `);
    });
  }
  renderJadwalGuru();

  // ===== PERLU DINILAI =====
  function renderPerluDinilai(){
    const $container = $('#perlu-dinilai-guru');
    if(!$container.length) return;

    const jawabanTugas = DB.jawaban().filter(j =>
      tugasIds.includes(j.tugasId) && j.status === 'menunggu'
    );
    const jawabanUjian = DB.jawabanUjian().filter(j =>
      ujianIds.includes(j.ujianId) && j.status === 'menunggu'
    );

    const daftarPerlu = [];

    const tugasMap = {};
    jawabanTugas.forEach(j => {
      if(!tugasMap[j.tugasId]) tugasMap[j.tugasId] = 0;
      tugasMap[j.tugasId]++;
    });
    Object.keys(tugasMap).forEach(tid => {
      const tugas = tugasGuru.find(t => t.id === tid);
      if(tugas){
        daftarPerlu.push({
          tipe: 'Tugas',
          judul: tugas.judul,
          jumlah: tugasMap[tid],
          kelas: tugas.kelas,
          mapel: tugas.mapel
        });
      }
    });

    const ujianMap = {};
    jawabanUjian.forEach(j => {
      if(!ujianMap[j.ujianId]) ujianMap[j.ujianId] = 0;
      ujianMap[j.ujianId]++;
    });
    Object.keys(ujianMap).forEach(uid => {
      const ujian = ujianGuru.find(u => u.id === uid);
      if(ujian){
        daftarPerlu.push({
          tipe: ujian.jenis || 'Ujian',
          judul: ujian.judul,
          jumlah: ujianMap[uid],
          kelas: ujian.kelas,
          mapel: ujian.mapel
        });
      }
    });

    if($('#cnt-perlu-dinilai').length) $('#cnt-perlu-dinilai').text(daftarPerlu.length);

    $container.empty();

    if(daftarPerlu.length === 0){
      $container.append(`<div class="empty" style="padding:20px"><p class="mut" style="font-size:13px">Tidak ada tugas/ujian yang perlu dinilai.</p></div>`);
      return;
    }

    daftarPerlu.slice(0, 5).forEach(p => {
      let badgeTipe = '', iconTipe = 'T', bgIcon = '#fde8e8', colorIcon = '#c1272d';
      if(p.tipe === 'Tugas'){
        badgeTipe = '<span class="bd info">Tugas</span>';
        iconTipe = 'T';
        bgIcon = 'var(--pri-2)';
        colorIcon = 'var(--pri)';
      } else if(p.tipe === 'UTS'){
        badgeTipe = '<span class="bd warn">UTS</span>';
        iconTipe = 'U';
        bgIcon = '#fef3c7';
        colorIcon = '#d97706';
      } else if(p.tipe === 'UAS'){
        badgeTipe = '<span class="bd ok">UAS</span>';
        iconTipe = 'U';
        bgIcon = '#d1fae5';
        colorIcon = '#10b981';
      } else {
        badgeTipe = '<span class="bd">Ujian</span>';
        iconTipe = 'U';
      }

      const judulTampil = p.tipe === 'Tugas' ? p.judul : `${p.tipe}: ${esc(p.judul)}`;

      $container.append(`
        <div class="activity-item">
          <div class="act-av" style="background:${bgIcon};color:${colorIcon}">${iconTipe}</div>
          <div class="act-body">
            <p><b>${judulTampil}</b> ${badgeTipe}</p>
            <small style="color:#c1272d">${p.jumlah} pengumpulan baru · ${esc(p.kelas)}</small>
          </div>
        </div>
      `);
    });
  }
  renderPerluDinilai();
});