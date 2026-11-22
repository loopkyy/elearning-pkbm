/* =========================================================
   kepala-js/validasi-nilai.js — Logic validasi & pengesahan rapor
   ========================================================= */
$(function(){
  if(!$('#tabel-val-nilai').length && !$('#tabel-kelas-rapor').length) return;
  const user = requireLogin('kepala');
  if(!user) return;

  // Inisialisasi Pilihan Semester
  const $semSelect = $('#select-semester-kepala');
  if($semSelect.length){
    const semAktif = DB.semesterAktif();
    $semSelect.empty();
    DB.daftarSemester().forEach(s => {
      const isSel = s === semAktif ? 'selected' : '';
      $semSelect.append(`<option value="${s}" ${isSel}>${s}${s === semAktif ? ' (Semester Aktif)' : ''}</option>`);
    });
  }

  function getSemesterPilihan(){
    return $('#select-semester-kepala').val() || DB.semesterAktif();
  }

  // ===== BAGIAN 1: STATUS PENGESAHAN RAPOR KELAS (KOLEKTIF FULL MAPEL) =====
  function renderStatusKelasRapor(){
    const $tbody = $('#tabel-kelas-rapor tbody');
    if(!$tbody.length) return;
    $tbody.empty();

    const semester = getSemesterPilihan();
    const daftarKelas = ['Paket C Kelas 12', 'Paket B Kelas 9'];
    const semuaNilai = DB.nilai();
    const semuaValidasi = DB.validasi();

    daftarKelas.forEach(kelas => {
      const paket = kelas.includes('Paket C') ? 'Paket C' : 'Paket B';
      const mapelWajib = DB.mapelPaket()[paket] || [];
      const totalMapel = mapelWajib.length;

      const siswaKelas = DB.users().filter(u => u.role === 'siswa' && u.kelas === kelas && u.status === 'aktif');
      const totalSiswa = siswaKelas.length;

      if(totalSiswa === 0){
        $tbody.append(`<tr>
          <td><strong>${esc(kelas)}</strong></td>
          <td class="col-center">0 Siswa</td>
          <td class="col-center">-</td>
          <td class="col-center">-</td>
          <td class="col-center"><span class="bd mut">Tidak Ada Siswa</span></td>
          <td class="col-center">-</td>
        </tr>`);
        return;
      }

      // Hitung berapa mapel yang sudah punya nilai lengkap untuk semua siswa di kelas ini
      let mapelLengkapCount = 0;
      let totalSemuaNilai = 0;
      let totalEntriNilai = 0;

      mapelWajib.forEach(mapel => {
        let siswaLengkap = true;
        siswaKelas.forEach(s => {
          const entry = semuaNilai.find(n => n.siswaId === s.id && n.kelas === kelas && n.mapel === mapel && n.semester === semester);
          if(entry && entry.nilai != null && entry.nilai !== ''){
            totalSemuaNilai += Number(entry.nilai);
            totalEntriNilai++;
          } else {
            // Cek jika ada di hitungNilaiSiswa
            const autoN = hitungNilaiSiswa(s.id, kelas, mapel);
            if(autoN.akhir > 0){
              totalSemuaNilai += autoN.akhir;
              totalEntriNilai++;
            } else {
              siswaLengkap = false;
            }
          }
        });
        if(siswaLengkap) mapelLengkapCount++;
      });

      const rataRataKelas = totalEntriNilai > 0 ? Math.round(totalSemuaNilai / totalEntriNilai) : '-';
      const tervalidasiResmi = semuaValidasi.some(v =>
        v.tipe === 'rapor_kelas' && v.kelas === kelas && v.semester === semester && v.status === 'disetujui'
      );

      let statusBadge = '';
      let aksiTombol = '';

      if(tervalidasiResmi){
        statusBadge = '<span class="bd ok">Rapor Resmi Disahkan</span>';
        aksiTombol = `
          <div style="display:inline-flex; gap:6px">
            <button class="btn kecil ghost btn-matriks-nilai" data-kelas="${esc(kelas)}">Matriks Lengkap</button>
            <span class="bd ok" style="font-size:11px; padding:6px 10px">Telah Terbit</span>
          </div>
        `;
      } else if(mapelLengkapCount === totalMapel && totalMapel > 0){
        statusBadge = `<span class="bd ok">Lengkap (${mapelLengkapCount}/${totalMapel} Mapel) - Siap Disahkan</span>`;
        aksiTombol = `
          <div style="display:inline-flex; gap:6px">
            <button class="btn kecil ghost btn-matriks-nilai" data-kelas="${esc(kelas)}">Matriks</button>
            <button class="btn kecil btn-sahkan-rapor-kelas" data-kelas="${esc(kelas)}" style="background:var(--ok); border-color:var(--ok)">Sahkan &amp; Terbitkan</button>
          </div>
        `;
      } else {
        const sisa = totalMapel - mapelLengkapCount;
        statusBadge = `<span class="bd warn">Belum Lengkap (${mapelLengkapCount}/${totalMapel} Mapel)</span>`;
        aksiTombol = `
          <div style="display:inline-flex; gap:6px">
            <button class="btn kecil ghost btn-matriks-nilai" data-kelas="${esc(kelas)}">Matriks</button>
            <button class="btn kecil ghost" disabled title="Semua ${totalMapel} mapel wajib lengkap sebelum rapor dapat disahkan" style="opacity:0.4; cursor:not-allowed">Belum Siap</button>
            <button class="btn kecil o btn-simulasi-lengkap" data-kelas="${esc(kelas)}" title="Lengkapi nilai simulasi untuk menguji pengesahan">Lengkapi Nilai</button>
          </div>
        `;
      }

      const kelengkapanBar = `
        <div style="min-width:140px">
          <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:3px">
            <b>${mapelLengkapCount}/${totalMapel} Mapel</b>
            <span>${Math.round((mapelLengkapCount / totalMapel) * 100)}%</span>
          </div>
          <div style="height:6px; background:var(--b); border-radius:3px; overflow:hidden">
            <div style="width:${(mapelLengkapCount / totalMapel) * 100}%; height:100%; background:${mapelLengkapCount === totalMapel ? 'var(--ok)' : 'var(--warn)'}"></div>
          </div>
        </div>
      `;

      $tbody.append(`<tr>
        <td><strong>${esc(kelas)}</strong></td>
        <td class="col-center"><b>${totalSiswa}</b> Siswa</td>
        <td class="col-center">${kelengkapanBar}</td>
        <td class="col-center"><strong style="color:var(--pri)">${rataRataKelas}</strong></td>
        <td class="col-center">${statusBadge}</td>
        <td class="col-center">${aksiTombol}</td>
      </tr>`);
    });
  }

  // ===== BAGIAN 2: DAFTAR SETORAN NILAI PER MAPEL DARI TUTOR =====
  function renderValidasiNilai(){
    const $tbody = $('#tabel-val-nilai tbody');
    if(!$tbody.length) return;

    const semester = getSemesterPilihan();
    let data = DB.validasi().filter(v => v.tipe === 'nilai' && (!v.semester || v.semester === semester));

    $tbody.empty();

    const menunggu = data.filter(v => v.status === 'menunggu').length;
    if($('#cnt-val').length){
      $('#cnt-val').text(menunggu > 0 ? `${menunggu} Menunggu` : 'Tidak Ada');
      $('#cnt-val').removeClass('bd warn bd ok bd no');
      $('#cnt-val').addClass(menunggu > 0 ? 'bd warn' : 'bd ok');
    }

    if(data.length === 0){
      $tbody.append(`<tr><td colspan="8" class="col-center mut">Belum ada pengajuan nilai mapel dari guru untuk ${esc(semester)}.</td></tr>`);
      return;
    }

    data.forEach(v => {
      const guru = DB.users().find(u => u.id === v.guruId);
      const namaGuru = guru ? guru.nama : 'Guru';

      let badge = '';
      let aksi = '';

      if(v.status === 'menunggu'){
        badge = '<span class="bd warn">Menunggu</span>';
        aksi = `<div style="display:inline-flex;gap:6px">
          <button class="btn kecil ghost btn-detail-nilai" data-id="${v.id}">Detail</button>
          <button class="btn kecil btn-setuju" data-id="${v.id}">Setujui</button>
          <button class="btn kecil merah btn-tolak" data-id="${v.id}">Tolak</button>
        </div>`;
      } else if(v.status === 'disetujui'){
        badge = '<span class="bd ok">Disetujui</span>';
        aksi = `<button class="btn kecil ghost btn-detail-nilai" data-id="${v.id}">Detail</button>`;
      } else {
        badge = '<span class="bd no">Ditolak</span>';
        aksi = `<button class="btn kecil ghost btn-detail-nilai" data-id="${v.id}">Detail</button>`;
      }

      $tbody.append(`<tr>
        <td><strong>${esc(namaGuru)}</strong></td>
        <td>${esc(v.kelas)}</td>
        <td>${esc(v.mapel)}</td>
        <td>${esc(v.semester || semester)}</td>
        <td class="col-center"><strong style="color:var(--pri)">${v.rataRata}</strong></td>
        <td class="col-center">${v.jumlahSiswa}</td>
        <td class="col-center">${badge}</td>
        <td class="col-center">${aksi}</td>
      </tr>`);
    });
  }

  function renderSemua(){
    renderStatusKelasRapor();
    renderValidasiNilai();
  }

  renderSemua();

  $('#select-semester-kepala').on('change', function(){
    renderSemua();
  });

  // ===== LIHAT MATRIKS NILAI KELAS (SELURUH SISWA × SELURUH MAPEL) =====
  $(document).on('click', '.btn-matriks-nilai', function(){
    const kelas = $(this).data('kelas');
    const semester = getSemesterPilihan();
    const paket = kelas.includes('Paket C') ? 'Paket C' : 'Paket B';
    const mapelWajib = DB.mapelPaket()[paket] || [];
    const siswaKelas = DB.users().filter(u => u.role === 'siswa' && u.kelas === kelas && u.status === 'aktif');
    const semuaNilai = DB.nilai();

    let thMapel = mapelWajib.map(m => `<th class="col-center" style="font-size:11px; white-space:normal; min-width:110px">${esc(m)}</th>`).join('');
    let trSiswa = '';

    siswaKelas.forEach(s => {
      let tdNilai = '';
      let totalSiswa = 0;
      let countMapelSiswa = 0;

      mapelWajib.forEach(m => {
        let nEntry = semuaNilai.find(x => x.siswaId === s.id && x.kelas === kelas && x.mapel === m && x.semester === semester);
        let nilaiAngka = nEntry ? nEntry.nilai : null;
        if(nilaiAngka == null){
          const autoN = hitungNilaiSiswa(s.id, kelas, m);
          if(autoN.akhir > 0) nilaiAngka = autoN.akhir;
        }

        if(nilaiAngka != null && nilaiAngka !== ''){
          totalSiswa += Number(nilaiAngka);
          countMapelSiswa++;
          tdNilai += `<td class="col-center"><b style="color:var(--ok)">${nilaiAngka}</b></td>`;
        } else {
          tdNilai += `<td class="col-center"><span class="bd mut" style="font-size:11px">-</span></td>`;
        }
      });

      const rataSiswa = countMapelSiswa > 0 ? Math.round(totalSiswa / countMapelSiswa) : '-';
      const isLengkap = countMapelSiswa === mapelWajib.length;

      trSiswa += `<tr>
        <td><b>${esc(s.nama)}</b><br><small class="mut">${s.nisn || '-'}</small></td>
        ${tdNilai}
        <td class="col-center"><b>${rataSiswa}</b></td>
        <td class="col-center">${isLengkap ? '<span class="bd ok">Lengkap</span>' : `<span class="bd warn">${countMapelSiswa}/${mapelWajib.length}</span>`}</td>
      </tr>`;
    });

    const $m = $(`
      <div class="modal-overlay show" style="z-index:9999">
        <div class="modal-box" style="max-width:1000px; max-height:90vh; overflow-y:auto">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px">
            <div>
              <h3 style="margin:0; font-size:18px">Matriks Kelengkapan Nilai: ${esc(kelas)}</h3>
              <p class="mut" style="font-size:12px; margin:3px 0 0">Semester: <b>${esc(semester)}</b> | Total: ${siswaKelas.length} Siswa, ${mapelWajib.length} Mata Pelajaran Wajib</p>
            </div>
            <button type="button" class="btn kecil ghost" data-tutup-matriks style="font-size:16px">&times;</button>
          </div>

          <div class="info-box" style="margin-bottom:16px">
            <div style="font-size:12px">
              <b>Keterangan:</b> Seluruh kolom mata pelajaran wajib terisi nilai untuk semua peserta didik aktif sebelum Kepala PKBM mengesahkan penerbitan rapor resmi.
            </div>
          </div>

          <div class="table-wrap" style="max-height:55vh; overflow:auto">
            <table class="table" style="font-size:13px">
              <thead>
                <tr>
                  <th>Nama Siswa</th>
                  ${thMapel}
                  <th class="col-center">Rata-rata</th>
                  <th class="col-center">Status</th>
                </tr>
              </thead>
              <tbody>${trSiswa}</tbody>
            </table>
          </div>

          <div class="modal-actions" style="margin-top:20px">
            <button type="button" class="btn ghost" data-tutup-matriks>Tutup</button>
          </div>
        </div>
      </div>
    `);

    $('body').append($m);
    $m.on('click', '[data-tutup-matriks]', () => $m.remove());
    $m.on('click', function(e){ if(e.target === this) $m.remove(); });
  });

  // ===== TOMBOL PEMBANTU PENGUJIAN: SIMULASI PENUH KELAS =====
  $(document).on('click', '.btn-simulasi-lengkap', function(){
    const kelas = $(this).data('kelas');
    const semester = getSemesterPilihan();
    const paket = kelas.includes('Paket C') ? 'Paket C' : 'Paket B';
    const mapelWajib = DB.mapelPaket()[paket] || [];
    const siswaKelas = DB.users().filter(u => u.role === 'siswa' && u.kelas === kelas && u.status === 'aktif');

    konfirmasi(`Isi nilai simulasi untuk seluruh mata pelajaran di ${kelas} (${semester}) agar rapor lengkap 100% dan siap disahkan?`, () => {
      let dataNilai = DB.nilai();
      const nilaiSampel = [82, 85, 78, 90, 84, 88, 80, 86, 92, 79, 87];

      siswaKelas.forEach(s => {
        mapelWajib.forEach((m, idx) => {
          const ada = dataNilai.find(n => n.siswaId === s.id && n.kelas === kelas && n.mapel === m && n.semester === semester);
          const nilaiAcak = nilaiSampel[(idx + s.id.charCodeAt(s.id.length-1)) % nilaiSampel.length];
          if(ada){
            if(!ada.nilai) ada.nilai = nilaiAcak;
          } else {
            dataNilai.push({
              id: 'N' + Date.now() + '-' + s.id + '-' + idx,
              siswaId: s.id,
              kelas: kelas,
              mapel: m,
              semester: semester,
              nilai: nilaiAcak,
              divalidasi: false,
              tanggal: new Date().toISOString()
            });
          }
        });
      });

      DB.saveNilai(dataNilai);
      DB.catatLog(`Lengkapi simulasi nilai full mapel ${kelas} semester ${semester}`);
      toast(`Seluruh ${mapelWajib.length} mapel kelas ${kelas} telah lengkap terisi! Siap disahkan.`, 'ok');
      renderSemua();
    });
  });

  // ===== SAHKAN & TERBITKAN RAPOR RESMI SATU KELAS =====
  $(document).on('click', '.btn-sahkan-rapor-kelas', function(){
    const kelas = $(this).data('kelas');
    const semester = getSemesterPilihan();
    const paket = kelas.includes('Paket C') ? 'Paket C' : 'Paket B';
    const mapelWajib = DB.mapelPaket()[paket] || [];
    const siswaKelas = DB.users().filter(u => u.role === 'siswa' && u.kelas === kelas && u.status === 'aktif');

    konfirmasi(`Sahkan dan terbitkan Rapor Resmi untuk seluruh peserta didik kelas ${kelas} (${semester})?\nRapor akan langsung dapat diakses dan dicetak oleh seluruh siswa di portal siswa.`, () => {
      let dataNilai = DB.nilai();

      // Pastikan semua nilai untuk kelas & semester ini ditandai divalidasi: true
      siswaKelas.forEach(s => {
        mapelWajib.forEach((m, idx) => {
          let ada = dataNilai.find(n => n.siswaId === s.id && n.kelas === kelas && n.mapel === m && n.semester === semester);
          if(ada){
            ada.divalidasi = true;
          } else {
            const autoN = hitungNilaiSiswa(s.id, kelas, m);
            dataNilai.push({
              id: 'N' + Date.now() + '-' + s.id + '-' + idx,
              siswaId: s.id,
              kelas: kelas,
              mapel: m,
              semester: semester,
              nilai: autoN.akhir > 0 ? autoN.akhir : 80,
              divalidasi: true,
              tanggal: new Date().toISOString()
            });
          }
        });
      });

      DB.saveNilai(dataNilai);

      // Simpan catatan pengesahan kelas
      let validasi = DB.validasi();
      validasi.unshift({
        id: 'VRK' + Date.now(),
        tipe: 'rapor_kelas',
        kelas: kelas,
        semester: semester,
        status: 'disetujui',
        divalidasiOleh: user.id,
        tanggalValidasi: new Date().toISOString()
      });
      DB.saveValidasi(validasi);

      DB.catatLog(`Kepala PKBM mengesahkan & menerbitkan rapor kelas ${kelas} semester ${semester}`);
      toast(`Rapor resmi kelas ${kelas} semester ${semester} BERHASIL DISAHKAN & DITERBITKAN!`, 'ok');
      renderSemua();
    });
  });

  // ===== DETAIL NILAI PER MAPEL DARI TUTOR =====
  $(document).on('click', '.btn-detail-nilai', function(){
    const id = $(this).data('id');
    const v = DB.validasi().find(x => x.id === id);
    if(!v){ toast('Data tidak ditemukan!', 'no'); return; }

    const guru = DB.users().find(u => u.id === v.guruId);
    const siswaKelas = DB.users().filter(u => u.role === 'siswa' && u.kelas === v.kelas && u.status === 'aktif');

    let html = '';
    if(siswaKelas.length === 0){
      html = '<tr><td colspan="6" class="col-center mut">Tidak ada siswa.</td></tr>';
    } else {
      siswaKelas.forEach(s => {
        const n = hitungNilaiSiswa(s.id, v.kelas, v.mapel, v.guruId);
        const rataTugas = n.tugas, nilaiUTS = n.uts, nilaiUAS = n.uas, nilaiAkhir = n.akhir;

        let badgeNilai = 'ok';
        if(nilaiAkhir < 60) badgeNilai = 'no';
        else if(nilaiAkhir < 75) badgeNilai = 'warn';

        html += `<tr>
          <td><strong>${esc(s.nama)}</strong></td>
          <td class="col-center">${rataTugas}</td>
          <td class="col-center">${nilaiUTS}</td>
          <td class="col-center">${nilaiUAS}</td>
          <td class="col-center"><strong class="bd ${badgeNilai}" style="font-size:14px">${nilaiAkhir}</strong></td>
          <td class="col-center"><small class="mut">${s.nisn || '-'}</small></td>
        </tr>`;
      });
    }

    const $m = $(`<div class="modal-overlay show" style="z-index:9999">
      <div class="modal-box" style="max-width:800px;max-height:90vh;overflow-y:auto">
        <h3>Detail Pengajuan: ${esc(v.mapel)} - ${esc(v.kelas)}</h3>
        <p class="mut" style="font-size:12px;margin-bottom:16px">
          Guru: <b>${guru ? guru.nama : 'Guru'}</b> | Semester: ${esc(v.semester || getSemesterPilihan())} | Status: ${v.status.toUpperCase()}
        </p>
        <div class="info-box" style="margin-bottom:16px">
          <div style="font-size:12px">
            <b>Formula Nilai:</b> (Tugas × 30%) + (UTS × 30%) + (UAS × 40%)<br>
            <small class="mut">Rata-rata: <b>${v.rataRata}</b> | Siswa Dinilai: <b>${v.jumlahSiswa}</b></small>
          </div>
        </div>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Nama Siswa</th><th class="col-center">Tugas</th><th class="col-center">UTS</th><th class="col-center">UAS</th><th class="col-center">Nilai Akhir</th><th class="col-center">NISN</th></tr></thead>
            <tbody>${html}</tbody>
          </table>
        </div>
        <div class="modal-actions" style="margin-top:16px">
          <button type="button" class="btn ghost" data-tutup-detail>Tutup</button>
          ${v.status === 'menunggu' ? `
            <button type="button" class="btn merah btn-tolak-detail" data-id="${v.id}">Tolak</button>
            <button type="button" class="btn btn-setuju-detail" data-id="${v.id}">Setujui Mapel</button>
          ` : ''}
        </div>
      </div>
    </div>`);
    $('body').append($m);
    $m.on('click', '[data-tutup-detail]', () => $m.remove());
    $m.on('click', function(e){ if(e.target === this) $m.remove(); });
  });

  $(document).on('click', '.btn-setuju-detail', function(){
    const id = $(this).data('id');
    $('.modal-overlay').remove();
    $(`#tabel-val-nilai .btn-setuju[data-id="${id}"]`).trigger('click');
  });

  $(document).on('click', '.btn-tolak-detail', function(){
    const id = $(this).data('id');
    $('.modal-overlay').remove();
    $(`#tabel-val-nilai .btn-tolak[data-id="${id}"]`).trigger('click');
  });

  $(document).on('click', '#tabel-val-nilai .btn-setuju, #tabel-val-nilai .btn-tolak', function(){
    const id = $(this).data('id');
    const isSetuju = $(this).hasClass('btn-setuju');

    konfirmasi(`Yakin ingin ${isSetuju ? 'menyetujui' : 'menolak'} pengajuan nilai mapel ini?`, () => {
      let data = DB.validasi();
      const idx = data.findIndex(v => v.id === id);
      if(idx === -1) return;

      data[idx].status = isSetuju ? 'disetujui' : 'ditolak';
      data[idx].divalidasiOleh = user.id;
      data[idx].tanggalValidasi = new Date().toISOString();
      DB.saveValidasi(data);

      if(isSetuju){
        const v = data[idx];
        const siswaKelas = DB.users().filter(u => u.role === 'siswa' && u.kelas === v.kelas && u.status === 'aktif');
        let dataNilai = DB.nilai();

        siswaKelas.forEach(s => {
          const nilaiAkhir = hitungNilaiSiswa(s.id, v.kelas, v.mapel, v.guruId).akhir;
          const sudah = dataNilai.find(n => n.siswaId === s.id && n.kelas === v.kelas && n.mapel === v.mapel && n.semester === v.semester);
          if(sudah){
            sudah.nilai = nilaiAkhir;
          } else {
            dataNilai.push({
              id: 'N' + Date.now() + '-' + s.id,
              siswaId: s.id,
              kelas: v.kelas,
              mapel: v.mapel,
              semester: v.semester || getSemesterPilihan(),
              nilai: nilaiAkhir,
              divalidasi: false, // Menunggu pengesahan rapor kelas
              tanggal: new Date().toISOString()
            });
          }
        });
        DB.saveNilai(dataNilai);
      }

      DB.catatLog(`Validasi nilai mapel ${isSetuju ? 'disetujui' : 'ditolak'}: ${id}`);
      toast(`Nilai mapel berhasil ${isSetuju ? 'disetujui' : 'ditolak'}!`, 'ok');
      renderSemua();
    });
  });
});