/* =========================================================
   siswa-js/dashboard.js — Logic halaman dashboard siswa
   ========================================================= */
$(function(){
  if(!$('#jadwal-hari-ini-siswa').length) return;
  const user = requireLogin('siswa');
  if(!user) return;

  /* ===== JADWAL HARI INI + PERLU DIKERJAKAN + STATISTIK ===== */
  function renderDashboardSiswa(){
    const namaHari = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
    const hariIni = namaHari[new Date().getDay()];

    if($('#hari-ini-siswa').length) $('#hari-ini-siswa').text(hariIni);

    const jadwalSiswa = DB.jadwal().filter(j => j.kelas === user.kelas);
    const jadwalHariIni = jadwalSiswa.filter(j => j.hari === hariIni);
    jadwalHariIni.sort((a, b) => a.jamMulai.localeCompare(b.jamMulai));

    const $jadwal = $('#jadwal-hari-ini-siswa');
    $jadwal.empty();

    if(jadwalHariIni.length === 0){
      $jadwal.append(`
        <div class="empty" style="padding:20px">
          <p class="mut" style="font-size:13px">Tidak ada jadwal pelajaran hari ${hariIni}.</p>
        </div>
      `);
    } else {
      jadwalHariIni.forEach(j => {
        const guru = DB.users().find(u => u.id === j.guruId);
        const namaGuru = guru ? guru.nama : '-';

        const now = new Date();
        const jamNow = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
        const sedangBerlangsung = jamNow >= j.jamMulai && jamNow <= j.jamSelesai;

        const inisial = j.mapel.charAt(0).toUpperCase();
        const bgColor = sedangBerlangsung ? '#d1fae5' : 'var(--pri-2)';
        const textColor = sedangBerlangsung ? '#10b981' : 'var(--pri)';

        $jadwal.append(`
          <div class="activity-item">
            <div class="act-av" style="background:${bgColor};color:${textColor}">${inisial}</div>
            <div class="act-body">
              <p><b>${esc(j.mapel)}</b> — ${esc(namaGuru)}</p>
              <small>${j.jamMulai} - ${j.jamSelesai} ${sedangBerlangsung ? '· <span style="color:#10b981;font-weight:600">Sedang berlangsung</span>' : ''}</small>
            </div>
          </div>
        `);
      });
    }

    const $perlu = $('#perlu-dikerjakan');
    if($perlu.length){
      const tugasSiswa = DB.tugas().filter(t => t.kelas === user.kelas && t.status === 'aktif' && t.deadline >= tglLokal());
      const jawabanSiswa = DB.jawaban().filter(j => j.siswaId === user.id);
      const tugasBelum = tugasSiswa.filter(t => !jawabanSiswa.find(j => j.tugasId === t.id));

      if($('#cnt-perlu-dikerjakan').length) $('#cnt-perlu-dikerjakan').text(tugasBelum.length);

      $perlu.empty();
      if(tugasBelum.length === 0){
        $perlu.append(`
          <div class="empty" style="padding:20px">
            <p class="mut" style="font-size:13px">Tidak ada tugas yang perlu dikerjakan.</p>
          </div>
        `);
      } else {
        tugasBelum.slice(0, 3).forEach(t => {
          const isLewat = t.deadline < tglLokal();
          $perlu.append(`
            <div class="activity-item">
              <div class="act-av" style="background:#fde8e8;color:#c1272d">T</div>
              <div class="act-body">
                <p><b>${esc(t.judul)}</b></p>
                <small style="color:${isLewat ? 'var(--no)' : 'var(--acc)'}">
                  Batas: ${tglID(t.deadline)}${isLewat ? ' (Lewat)' : ''}
                </small>
              </div>
            </div>
          `);
        });
      }
    }

    const mapelUnik = [...new Set(jadwalSiswa.map(j => j.mapel))];
    if($('#stat-mapel').length) $('#stat-mapel').text(mapelUnik.length);

    const tugasAktif = DB.tugas().filter(t => t.kelas === user.kelas && t.status === 'aktif' && t.deadline >= tglLokal());
    const jawabanAll = DB.jawaban().filter(j => j.siswaId === user.id);
    const tugasBelumAll = tugasAktif.filter(t => !jawabanAll.find(j => j.tugasId === t.id));
    if($('#stat-tugas-aktif').length) $('#stat-tugas-aktif').text(tugasBelumAll.length);

    const nilaiSiswa = DB.nilai().filter(n => n.siswaId === user.id && n.divalidasi === true);
    const rataNilai = nilaiSiswa.length > 0
      ? Math.round(nilaiSiswa.reduce((a, b) => a + Number(b.nilai), 0) / nilaiSiswa.length)
      : 0;
    if($('#stat-rata-nilai').length) $('#stat-rata-nilai').text(rataNilai);

    const absensiSiswa = DB.absensi().filter(a => a.siswaId === user.id);
    const hadir = absensiSiswa.filter(a => a.status === 'Hadir').length;
    const persenHadir = absensiSiswa.length > 0
      ? Math.round((hadir / absensiSiswa.length) * 100)
      : 0;
    if($('#stat-kehadiran').length) $('#stat-kehadiran').text(persenHadir + '%');
  }
  renderDashboardSiswa();

  /* ===== KELAS AKADEMIK ===== */
  function renderKelasAkademik(){
    const $container = $('#kelas-akademik-container');
    if(!$container.length) return;

    let paketKey = 'Paket C', labelPaket = 'Paket C', tagPaket = 'c';
    if(user.kelas.includes('Paket B')){ paketKey = 'Paket B'; labelPaket = 'Paket B'; tagPaket = 'b'; }
    else if(user.kelas.includes('Paket C')){ paketKey = 'Paket C'; labelPaket = 'Paket C'; tagPaket = 'c'; }

    let mapelDefault = [];
    const mapelPaketData = DB.mapelPaket ? DB.mapelPaket() : {};
    if(mapelPaketData && mapelPaketData[paketKey]) mapelDefault = mapelPaketData[paketKey];

    if(mapelDefault.length === 0){
      const FALLBACK = {
        'Paket B': [
          'Pendidikan Agama dan Budi Pekerti','Pendidikan Pancasila','Bahasa Indonesia','Matematika',
          'Ilmu Pengetahuan Alam (IPA)','Ilmu Pengetahuan Sosial (IPS)','Bahasa Inggris','PJOK',
          'Informatika','Seni dan Prakarya','Muatan Lokal'
        ],
        'Paket C': [
          'Pendidikan Agama dan Budi Pekerti','Pendidikan Pancasila','Bahasa Indonesia','Matematika',
          'Bahasa Inggris','Sejarah','Informatika','Seni dan Prakarya','Ekonomi','PJOK'
        ]
      };
      mapelDefault = FALLBACK[paketKey] || FALLBACK['Paket C'];
    }

    const jadwalSiswa = DB.jadwal().filter(j => j.kelas === user.kelas);
    const mapelMap = {};
    jadwalSiswa.forEach(j => {
      if(!mapelMap[j.mapel]) mapelMap[j.mapel] = { mapel: j.mapel, guruId: j.guruId, jadwal: [] };
      mapelMap[j.mapel].jadwal.push(j);
    });

    const semuaMapel = [...new Set([...mapelDefault, ...Object.keys(mapelMap)])];

    const daftarMapel = semuaMapel.map(mapel => {
      if(mapelMap[mapel]) return mapelMap[mapel];
      return { mapel, guruId: null, jadwal: [], isFallback: true };
    });

    if($('#cnt-kelas-akademik').length) $('#cnt-kelas-akademik').text(daftarMapel.length + ' mapel');

    $container.empty();
    const absensiSiswa = DB.absensi().filter(a => a.siswaId === user.id);

    daftarMapel.forEach(m => {
      const guru = m.guruId ? DB.users().find(u => u.id === m.guruId) : null;
      const namaGuru = guru ? guru.nama : (m.isFallback ? 'Belum ada guru' : 'Guru');

      let infoJadwal = '-';
      if(m.jadwal.length > 0){
        const jadwalUtama = m.jadwal.sort((a, b) =>
          ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'].indexOf(a.hari) -
          ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'].indexOf(b.hari)
        )[0];
        infoJadwal = `${jadwalUtama.hari}, ${jadwalUtama.jamMulai} - ${jadwalUtama.jamSelesai}`;
        if(m.jadwal.length > 1) infoJadwal = `${m.jadwal.length} jadwal (${jadwalUtama.hari}, ${jadwalUtama.jamMulai}-${jadwalUtama.jamSelesai})`;
      } else if(m.isFallback){
        infoJadwal = `<span class="mut">Jadwal belum tersedia</span>`;
      }

      const absensiMapel = absensiSiswa.filter(a => a.mapel === m.mapel);
      const hadir = absensiMapel.filter(a => a.status === 'Hadir').length;
      const sesiMapel = DB.sesiAbsen().filter(s => s.kelas === user.kelas && s.mapel === m.mapel).length;
      const totalSesi = sesiMapel > 0 ? sesiMapel : 0;
      const persen = totalSesi > 0 ? Math.round((hadir / totalSesi) * 100) : 0;

      $container.append(`
        <a href="materi.html" class="kelas-card" style="text-decoration:none">
          <div class="kelas-head">
            <h3>${esc(m.mapel)}</h3>
            <span class="kelas-tag ${tagPaket}">${labelPaket}</span>
          </div>
          <div class="kelas-meta">
            <p>Guru: ${esc(namaGuru)}</p>
            <p>${infoJadwal}</p>
          </div>
          <div class="pg-row"><span>Kehadiran: ${hadir} dari ${totalSesi}</span><b>${persen}%</b></div>
          <div class="pg"><i style="--w:${persen}%"></i></div>
        </a>
      `);
    });
  }
  renderKelasAkademik();
});