$(function(){
  if(!$('#tabel-rapor').length) return;
  const user = requireLogin('siswa');
  if(!user) return;

  const $semSelect = $('#select-semester');
  if($semSelect.length){
    const semAktif = DB.semesterAktif();
    $semSelect.empty();
    DB.daftarSemester().forEach(s => {
      const isSel = s === semAktif ? 'selected' : '';
      $semSelect.append(`<option value="${s}" ${isSel}>${s}${s === semAktif ? ' (Aktif)' : ''}</option>`);
    });
  }

/* komentar: fungsi renderNamaKepalaRapor */
  function renderNamaKepalaRapor() {
    const kepala = DB.users().find(u => u.role === 'kepala');
    const namaKepala = (kepala && kepala.nama) ? kepala.nama : 'Kepala PKBM Alimmutamad';
    $('#nama-kepala-rapor').text(namaKepala);
  }

/* komentar: fungsi renderRekapAbsensi */
  function renderRekapAbsensi() {
    const listAbsen = DB.absensi().filter(a => a.siswaId === user.id);
    const hadir = listAbsen.filter(a => a.status === 'Hadir').length;
    const sakit = listAbsen.filter(a => a.status === 'Sakit').length;
    const izin  = listAbsen.filter(a => a.status === 'Izin').length;
    const alpa  = listAbsen.filter(a => a.status === 'Alpa').length;

    $('#absen-hadir').text(hadir);
    $('#absen-sakit').text(sakit);
    $('#absen-izin').text(izin);
    $('#absen-alpa').text(alpa);
  }

  // catatan rapor dibuat otomatis dari rata-rata nilai, mapel yang di bawah 75, dan jumlah alpa
/* komentar: fungsi buatCatatanRapor */
  function buatCatatanRapor(nilaiSemester, rataRata) {
    const mapelPerluPendampingan = nilaiSemester
      .filter(n => Number(n.nilai) < 75)
      .map(n => n.mapel);

    const alpaCount = Number($('#absen-alpa').text()) || 0;

    let catatan = '';

    if (rataRata >= 85 && mapelPerluPendampingan.length === 0) {
      catatan = `Rata-rata nilai semester ${rataRata}. Peserta didik menunjukkan capaian belajar yang sangat baik di seluruh mata pelajaran. Pertahankan prestasi, ketekunan, dan semangat belajar.`;
    } else if (rataRata >= 75) {
      catatan = `Rata-rata nilai semester ${rataRata}. Capaian belajar tergolong baik pada sebagian besar mata pelajaran`;
      if (mapelPerluPendampingan.length > 0) {
        catatan += `, dengan catatan pendampingan lanjutan pada ${mapelPerluPendampingan.join(', ')}`;
      }
      catatan += '. Terus tingkatkan konsistensi dan keaktifan dalam mengikuti pembelajaran.';
    } else {
      catatan = `Rata-rata nilai semester ${rataRata}. Peserta didik masih memerlukan pendampingan serta latihan tambahan pada beberapa mata pelajaran`;
      if (mapelPerluPendampingan.length > 0) {
        catatan += ` (${mapelPerluPendampingan.join(', ')})`;
      }
      catatan += ' agar capaian hasil belajar dapat lebih optimal di semester berikutnya.';
    }

    if (alpaCount > 0) {
      catatan += ` Kehadiran juga perlu lebih diperhatikan dengan mengurangi sesi tanpa keterangan (${alpaCount} sesi).`;
    }

    return catatan;
  }

/* komentar: fungsi renderRapor */
  function renderRapor(semesterPilihan){
    const $tbody = $('#tabel-rapor tbody');
    if(!$tbody.length) return;

    const semester = semesterPilihan || $('#select-semester').val() || 'Ganjil 2026/2027';
    $('#judul-semester').text('Rapor ' + semester);

    // rapor cuma menampilkan nilai yang sudah disahkan kepala (divalidasi = true)
    const semuaNilai = DB.nilai().filter(n =>
      n.siswaId === user.id && n.divalidasi === true
    );

    const nilaiSemester = semuaNilai.filter(n => n.semester === semester);
    $tbody.empty();

    if(nilaiSemester.length === 0){
      $tbody.append(`<tr><td colspan="3" class="col-center mut">Belum ada nilai rapor untuk ${esc(semester)}. Menunggu validasi Kepala PKBM.</td></tr>`);
      $('#badge-rapor').text('Menunggu Validasi').removeClass('bd ok').addClass('bd warn');
      $('#rata-rapor').text('-');
      $('#catatan-rapor').text('Catatan perkembangan akan tampil setelah rapor pada semester ini divalidasi.');
      return;
    }

    let totalNilai = 0;

    nilaiSemester.forEach(n => {
      const nilai = Number(n.nilai);
      totalNilai += nilai;

      // predikat: A >= 85, B >= 75, C >= 65, D >= 55, selebihnya E
      let predikat = 'E', badge = 'no';
      if(nilai >= 85){ predikat = 'A'; badge = 'ok'; }
      else if(nilai >= 75){ predikat = 'B'; badge = 'ok'; }
      else if(nilai >= 65){ predikat = 'C'; badge = 'warn'; }
      else if(nilai >= 55){ predikat = 'D'; badge = 'warn'; }

      $tbody.append(`<tr>
        <td><strong>${esc(n.mapel)}</strong></td>
        <td class="col-center"><strong style="color:var(--pri);font-size:15px">${nilai}</strong></td>
        <td class="col-center"><span class="bd ${badge}">${predikat}</span></td>
      </tr>`);
    });

    const rataRata = Math.round(totalNilai / nilaiSemester.length);
    $('#rata-rapor').text(rataRata);
    $('#catatan-rapor').text(buatCatatanRapor(nilaiSemester, rataRata));

    $('#badge-rapor').text('Tervalidasi Resmi').removeClass('bd warn').addClass('bd ok');
  }

  renderNamaKepalaRapor();
  renderRekapAbsensi();
  renderRapor();

  $('#select-semester').on('change', function(){
    renderRapor($(this).val());
  });

  const akun = DB.users().find(u => u.id === user.id) || user;
  $('#print-identitas').text(`${akun.nama} · NISN: ${akun.nisn || '-'} · Kelas: ${akun.kelas || '-'}`);

  $(document).on('click', '#btn-cetak-rapor', function(e){
    e.preventDefault();
    window.print();
  });
});
