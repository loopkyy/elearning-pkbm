$(function(){
  if(!$('#tabel-rekap-siswa').length) return;
  const user = requireLogin('guru');
  if(!user) return;

  if($('#rekap-kelas').length){
    const kelasGuru = [...new Set((user.mengajar || []).map(m => m.kelas))];
    $('#rekap-kelas').empty().append('<option value="">-- Pilih Kelas --</option>');
    kelasGuru.forEach(k => $('#rekap-kelas').append(`<option value="${k}">${k}</option>`));
  }

  if($('#rekap-semester').length){
    const semAktif = DB.semesterAktif();
    $('#rekap-semester').empty();
    DB.daftarSemester().forEach(s => {
      const isSel = s === semAktif ? 'selected' : '';
      $('#rekap-semester').append(`<option value="${s}" ${isSel}>${s}${s === semAktif ? ' (Aktif)' : ''}</option>`);
    });
  }

  $('#rekap-kelas').off('change').on('change', function(){
    const kelasTerpilih = $(this).val();
    const mapelTersedia = (user.mengajar || [])
      .filter(m => m.kelas === kelasTerpilih)
      .map(m => m.mapel);

    $('#rekap-mapel').empty().append('<option value="">-- Pilih Mapel --</option>');
    mapelTersedia.forEach(m => $('#rekap-mapel').append(`<option value="${m}">${m}</option>`));

    renderRekap();
  });

  $('#rekap-mapel, #rekap-semester').off('change').on('change', function(){
    renderRekap();
  });

  // nilai tiap siswa dihitung langsung dari jawaban tugas dan ujian lewat hitungNilaiSiswa, bukan nilai yang disimpan
/* komentar: fungsi renderRekap */
  function renderRekap(){
    const $tbody = $('#tabel-rekap-siswa tbody');
    if(!$tbody.length) return;

    const kelasDipilih = $('#rekap-kelas').val() || '';
    const mapelDipilih = $('#rekap-mapel').val() || '';
    const semesterDipilih = $('#rekap-semester').val() || DB.semesterAktif();

    if(!kelasDipilih || !mapelDipilih){
      $tbody.html('<tr><td colspan="6" class="col-center mut">Pilih kelas & mapel dulu.</td></tr>');
      return;
    }

    const siswaKelas = DB.users().filter(u =>
      u.role === 'siswa' && u.kelas === kelasDipilih && u.status === 'aktif'
    );

    $tbody.empty();
    if(siswaKelas.length === 0){
      $tbody.append('<tr><td colspan="6" class="col-center mut">Tidak ada siswa di kelas ini.</td></tr>');
      return;
    }

    siswaKelas.forEach(s => {
      const n = hitungNilaiSiswa(s.id, kelasDipilih, mapelDipilih, user.id);
      const rataTugas = n.tugas, nilaiUTS = n.uts, nilaiUAS = n.uas, nilaiAkhir = n.akhir;

      // status di kolom terakhir diambil dari data pengajuan validasi ke kepala
      const validasiTerkait = DB.validasi().find(v =>
        v.tipe === 'nilai' && v.guruId === user.id &&
        v.kelas === kelasDipilih && v.mapel === mapelDipilih &&
        v.semester === semesterDipilih
      );

      let statusBadge = '';
      if(validasiTerkait){
        if(validasiTerkait.status === 'disetujui') statusBadge = '<span class="bd ok">Tervalidasi Kepala</span>';
        else if(validasiTerkait.status === 'ditolak') statusBadge = '<span class="bd no">Ditolak</span>';
        else statusBadge = '<span class="bd warn">Menunggu Validasi</span>';
      } else {
        statusBadge = nilaiAkhir > 0 ? '<span class="bd info">Belum Diajukan</span>' : '<span class="bd mut">Belum Ada Nilai</span>';
      }

      $tbody.append(`<tr data-id="${s.id}">
        <td><strong>${esc(s.nama)}</strong></td>
        <td class="col-center">${rataTugas}</td>
        <td class="col-center">${nilaiUTS}</td>
        <td class="col-center">${nilaiUAS}</td>
        <td class="col-center"><strong style="color:var(--pri); font-size:15px">${nilaiAkhir}</strong></td>
        <td class="col-center">${statusBadge}</td>
      </tr>`);
    });
  }

  renderRekap();

  // guru ajukan nilai satu kelas dan mapel ke kepala. yang disimpan di pengajuan cuma rata-ratanya, nilai per siswa dihitung ulang waktu kepala menyetujui
  $(document).on('click', '#btn-ajukan-validasi', function(){
    const kelas = $('#rekap-kelas').val();
    const mapel = $('#rekap-mapel').val();
    const semester = $('#rekap-semester').val() || DB.semesterAktif();
    if(!kelas || !mapel){ toast('Pilih kelas & mapel dulu!', 'warn'); return; }

    const sudah = DB.validasi().find(v =>
      v.tipe === 'nilai' && v.guruId === user.id &&
      v.kelas === kelas && v.mapel === mapel && v.semester === semester && v.status === 'menunggu'
    );
    // jangan sampai diajukan dua kali selama masih menunggu
    if(sudah){ toast(`Nilai semester ${semester} sudah diajukan! Menunggu Kepala PKBM.`, 'warn'); return; }

    const siswaKelas = DB.users().filter(u =>
      u.role === 'siswa' && u.kelas === kelas && u.status === 'aktif'
    );

    let totalNilai = 0, jumlahSiswa = 0;
    siswaKelas.forEach(s => {
      totalNilai += hitungNilaiSiswa(s.id, kelas, mapel, user.id).akhir;
      jumlahSiswa++;
    });

    const rataRata = jumlahSiswa > 0 ? Math.round(totalNilai / jumlahSiswa) : 0;

    konfirmasi(`Ajukan nilai ${mapel} (${kelas})\nSemester: ${semester}\n(Rata-rata: ${rataRata}, ${jumlahSiswa} siswa) ke Kepala PKBM?`, () => {
      let v = DB.validasi();
      v.unshift({
        id: 'V' + Date.now(),
        tipe: 'nilai',
        guruId: user.id,
        kelas,
        mapel,
        semester,
        rataRata: rataRata,
        jumlahSiswa: jumlahSiswa,
        status: 'menunggu',
        tanggal: tglLokal()
      });
      DB.saveValidasi(v);
      DB.catatLog(`Ajukan validasi nilai ${mapel} ${kelas} semester ${semester} (rata-rata ${rataRata})`);
      toast(`Nilai ${mapel} semester ${semester} berhasil diajukan!`, 'ok');
      renderRekap();
    });
  });

  $(document).on('click', '#btn-unduh-rekap', function(){
    const kelas = $('#rekap-kelas').val();
    const mapel = $('#rekap-mapel').val();
    if(!kelas || !mapel){ toast('Pilih kelas & mapel dulu!', 'warn'); return; }

    const siswa = DB.users().filter(u => u.role === 'siswa' && u.kelas === kelas && u.status === 'aktif');
    const baris = [['Nama','NISN','Tugas','UTS','UAS','Nilai Akhir']];
    siswa.forEach(s => {
      const n = hitungNilaiSiswa(s.id, kelas, mapel, user.id);
      baris.push([s.nama, s.nisn || '', n.tugas, n.uts, n.uas, n.akhir]);
    });
    if(siswa.length === 0){ toast('Tidak ada siswa di kelas ini.', 'warn'); return; }

    const nama = `rekap-nilai_${mapel}_${kelas}`.replace(/[^\w-]+/g, '_') + '.csv';
    unduhCSV(nama, baris);
    DB.catatLog(`Unduh rekap nilai ${mapel} ${kelas}`);
    toast('Rekap diunduh.', 'ok');
  });
});
