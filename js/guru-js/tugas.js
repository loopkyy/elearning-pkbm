$(function(){
  if(!$('#form-buat-tugas').length && !$('#tabel-tugas-aktif').length) return;
  const user = requireLogin('guru');
  if(!user) return;

  // form menyesuaikan tipe tugas: upload, pg, essay, atau campuran
  $(document).on('change', '#tugas-tipe', function(){
    const tipe = $(this).val();
    $('#pg-wrapper, #essay-wrapper, #bobot-wrapper').hide();
    $('#essay-upload-wrapper, #file-lampiran-wrapper').hide();

    if(tipe === 'pg'){
      $('#pg-wrapper').show();
      if($('#list-soal-pg').children().length === 0) tambahSoalPG();
    } else if(tipe === 'essay'){
      $('#essay-wrapper').show();
      $('#essay-upload-wrapper').show();
      if($('#list-soal-essay').children().length === 0) tambahSoalEssay();
    } else if(tipe === 'campuran'){
      $('#pg-wrapper').show();
      $('#essay-wrapper').show();
      $('#bobot-wrapper').show();
      $('#essay-upload-wrapper').show();
      if($('#list-soal-pg').children().length === 0) tambahSoalPG();
      if($('#list-soal-essay').children().length === 0) tambahSoalEssay();
    } else {
      $('#essay-upload-wrapper').show();
      $('#file-lampiran-wrapper').show();
    }
  });

/* komentar: fungsi tambahSoalPG */
  function tambahSoalPG(){
    const index = $('#list-soal-pg').children().length + 1;
    $('#list-soal-pg').append(`
      <div class="card soal-pg-item" style="margin-bottom:12px; background:var(--bg); padding:16px; border:1px solid var(--b);">
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <b style="color:var(--pri)">Soal ${index}</b>
          <button type="button" class="btn kecil merah btn-hapus-soal">Hapus</button>
        </div>
        <label>Pertanyaan <input type="text" class="q-text"></label>
        <div class="form-row" style="margin-top:8px">
          <label>A <input type="text" class="q-a"></label>
          <label>B <input type="text" class="q-b"></label>
        </div>
        <div class="form-row" style="margin-top:8px">
          <label>C <input type="text" class="q-c"></label>
          <label>D <input type="text" class="q-d"></label>
        </div>
        <label style="margin-top:8px; color:var(--pri-d)">Kunci
          <select class="q-kunci">
            <option value="A">A</option><option value="B">B</option>
            <option value="C">C</option><option value="D">D</option>
          </select>
        </label>
      </div>
    `);
  }

/* komentar: fungsi tambahSoalEssay */
  function tambahSoalEssay(){
    const index = $('#list-soal-essay').children().length + 1;
    $('#list-soal-essay').append(`
      <div class="card soal-essay-item" style="margin-bottom:12px; background:var(--bg); padding:16px; border:1px solid var(--b);">
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <b style="color:var(--pri)">Soal Essay ${index}</b>
          <button type="button" class="btn kecil merah btn-hapus-soal-essay-tugas">Hapus</button>
        </div>
        <label>Pertanyaan / Instruksi
          <textarea rows="3" class="q-essay-teks"></textarea>
        </label>
      </div>
    `);
  }

  $(document).on('click', '#form-buat-tugas #btn-tambah-soal', function(){ tambahSoalPG(); });
  $(document).on('click', '#form-buat-tugas #btn-tambah-soal-essay', function(){ tambahSoalEssay(); });
  $(document).on('click', '.btn-hapus-soal', function(){
    if($('#list-soal-pg').children().length <= 1){ toast('Minimal 1 soal!', 'warn'); return; }
    $(this).closest('.soal-pg-item').remove();
  });
  $(document).on('click', '.btn-hapus-soal-essay-tugas', function(){
    if($('#list-soal-essay').children().length <= 1){ toast('Minimal 1 soal Essay!', 'warn'); return; }
    $(this).closest('.soal-essay-item').remove();
  });

  // validasi dulu sesuai tipe tugasnya, baru disimpan
  $(document).on('submit', '#form-buat-tugas', function(e){
    e.preventDefault();
    const judul = $('#tugas-judul').val().trim();
    const kelas = $('#tugas-kelas').val();
    const mapel = $('#tugas-mapel').val();
    const tipe = $('#tugas-tipe').val();
    const deadline = $('#tugas-deadline').val();

    if(!judul || !kelas || !mapel || !deadline){ toast('Isi data utama!', 'warn'); return; }

    let soalPG = [], soalEssay = [], instruksi = '', bobotPG = 0, bobotEssay = 0;

    if(tipe === 'pg' || tipe === 'campuran'){
      let valid = true;
      $('#list-soal-pg .soal-pg-item').each(function(){
        const q = $(this).find('.q-text').val().trim();
        const a = $(this).find('.q-a').val().trim();
        const b = $(this).find('.q-b').val().trim();
        const c = $(this).find('.q-c').val().trim();
        const d = $(this).find('.q-d').val().trim();
        if(!q || !a || !b || !c || !d) valid = false;
        soalPG.push({ pertanyaan:q, opsi:{A:a,B:b,C:c,D:d}, kunci:$(this).find('.q-kunci').val() });
      });
      if(!valid){ toast('Lengkapi semua soal PG!', 'warn'); return; }
    }

    if(tipe === 'essay' || tipe === 'campuran'){
      let valid = true;
      $('#list-soal-essay .soal-essay-item').each(function(){
        const q = $(this).find('.q-essay-teks').val().trim();
        if(!q) valid = false;
        soalEssay.push({ pertanyaan:q });
      });
      if(!valid){ toast('Lengkapi semua soal Essay!', 'warn'); return; }
    }

    if(tipe === 'upload' || tipe === 'essay'){
      instruksi = $('#tugas-instruksi').val().trim();
      if(!instruksi){ toast('Instruksi wajib diisi!', 'warn'); return; }
    }

    // tipe campuran: bobot PG + bobot essay harus pas 100
    if(tipe === 'campuran'){
      bobotPG = parseInt($('#bobot-pg').val(), 10) || 0;
      bobotEssay = parseInt($('#bobot-essay').val(), 10) || 0;
      if(bobotPG <= 0 || bobotEssay <= 0){ toast('Bobot harus > 0!', 'warn'); return; }
      if(bobotPG + bobotEssay !== 100){ toast(`Total bobot harus 100% (sekarang ${bobotPG+bobotEssay}%)!`, 'warn'); return; }
    }

    const fileEl = $('#tugas-file-lampiran')[0];
    const lampiran = fileEl && fileEl.files ? fileEl.files[0] : null;

    const simpanTugas = function(fileData){
      let tugasData = DB.tugas();
      tugasData.unshift({
        id: 'T' + Date.now(),
        guruId: user.id,
        judul,
        kelas,
        mapel,
        tipe,
        deadline,
        semester: DB.semesterAktif(),
        fileLampiran: lampiran ? lampiran.name : null,
        fileLampiranData: fileData || null,
        soalPG,
        soalEssay,
        instruksi,
        bobotPG,
        bobotEssay,
        status: 'aktif'
      });
      DB.saveTugas(tugasData);
      DB.catatLog(`Buat tugas: ${judul}`);
      toast('Tugas berhasil diterbitkan!', 'ok');

      $('#form-buat-tugas')[0].reset();
      $('#list-soal-pg, #list-soal-essay').empty();
      $('#bobot-wrapper, #pg-wrapper, #essay-wrapper').hide();
      $('#essay-upload-wrapper, #file-lampiran-wrapper').show();
      renderTabelTugas();
    };

    // file diubah jadi base64 biar bisa disimpan di localStorage. dibatasi 4MB karena localStorage cuma sekitar 5MB total, di atas itu hanya nama file yang disimpan
    if(lampiran && lampiran.size <= 4 * 1024 * 1024){
      const reader = new FileReader();
      reader.onload = function(ev){ simpanTugas(ev.target.result); };
      reader.onerror = function(){ simpanTugas(null); };
      reader.readAsDataURL(lampiran);
    } else {
      simpanTugas(null);
    }
  });

/* komentar: fungsi renderTabelTugas */
  function renderTabelTugas(){
    const $a = $('#tabel-tugas-aktif'), $b = $('#tabel-tugas-arsip');
    if(!$a.length) return;
    const data = DB.tugas().filter(t => t.guruId === user.id);
    $a.empty(); $b.empty();
    const hariIni = tglLokal();
    let adaA = false, adaB = false;

    data.forEach(t => {
      let badge = '';
      if(t.tipe === 'pg') badge = '<span class="bd info">PG</span>';
      else if(t.tipe === 'essay') badge = '<span class="bd warn">Essay</span>';
      else if(t.tipe === 'campuran') badge = '<span class="bd ok">Campuran</span>';
      else badge = '<span class="bd">Upload</span>';

      const isLewat = t.deadline < hariIni;
      const isNonaktif = t.status === 'nonaktif';

      const aksiAktif = `<div style="display:inline-flex;gap:6px">
        <button class="btn kecil ghost btn-lihat-pengumpulan" data-id="${t.id}">Nilai</button>
        <button class="btn kecil merah btn-nonaktif" data-id="${t.id}">Non-Aktifkan</button></div>`;
      const aksiArsip = `<div style="display:inline-flex;gap:6px">
        <button class="btn kecil ghost btn-lihat-pengumpulan" data-id="${t.id}">Nilai</button>
        ${isNonaktif ? `<button class="btn kecil btn-aktifkan-lagi" data-id="${t.id}">Aktifkan</button>` : ''}</div>`;

      if(isLewat || isNonaktif){
        $b.append(`<tr><td><strong>${esc(t.judul)}</strong></td><td>${esc(t.kelas)}<br><small class="mut">${esc(t.mapel)}</small></td>
          <td class="col-center">${tglID(t.deadline)}</td>
          <td class="col-center">${isLewat ? '<span class="bd no">Lewat</span>' : '<span class="bd warn">Non-Aktif</span>'}</td>
          <td class="col-center">${aksiArsip}</td></tr>`);
        adaB = true;
      } else {
        $a.append(`<tr><td><strong>${esc(t.judul)}</strong></td><td>${esc(t.kelas)}<br><small class="mut">${esc(t.mapel)}</small></td>
          <td class="col-center">${badge}</td>
          <td class="col-center">${tglID(t.deadline)}</td>
          <td class="col-center">${aksiAktif}</td></tr>`);
        adaA = true;
      }
    });

    if(!adaA) $a.append('<tr><td colspan="5" class="col-center mut">Tidak ada tugas aktif.</td></tr>');
    if(!adaB) $b.append('<tr><td colspan="5" class="col-center mut">Belum ada arsip.</td></tr>');
  }
  renderTabelTugas();

  $(document).on('click', '.btn-nonaktif', function(){
    const id = $(this).data('id');
    konfirmasi('Non-aktifkan tugas ini?', () => {
      let d = DB.tugas();
      const i = d.findIndex(t => t.id === id);
      if(i !== -1){ d[i].status = 'nonaktif'; DB.saveTugas(d); DB.catatLog(`Non-aktifkan tugas ${id}`); toast('Dinonaktifkan.', 'ok'); renderTabelTugas(); }
    });
  });

  $(document).on('click', '.btn-aktifkan-lagi', function(){
    const id = $(this).data('id');
    const $m = $(`<div class="modal-overlay show"><div class="modal-box">
      <h3>Aktifkan Kembali</h3>
      <form id="form-extend-tugas" class="form">
        <label>Deadline Baru <input type="date" id="extend-deadline" required></label>
        <div class="modal-actions" style="margin-top:16px">
          <button type="button" class="btn ghost" data-tutup>Batal</button>
          <button type="submit" class="btn">Aktifkan</button>
        </div>
      </form></div></div>`);
    $('body').append($m);
    $m.on('click', '[data-tutup]', () => $m.remove());
    $m.find('#form-extend-tugas').on('submit', function(e){
      e.preventDefault();
      const nd = $('#extend-deadline').val();
      if(nd <= tglLokal()){ toast('Deadline harus > hari ini!', 'warn'); return; }
      let d = DB.tugas();
      const i = d.findIndex(t => t.id === id);
      if(i !== -1){ d[i].deadline = nd; d[i].status = 'aktif'; DB.saveTugas(d); DB.catatLog(`Aktifkan tugas ${id}`); toast('Diaktifkan!', 'ok'); $m.remove(); renderTabelTugas(); }
    });
  });

  $(document).on('click', '.btn-lihat-pengumpulan', function(){
    const tid = $(this).data('id');
    const tugas = DB.tugas().find(t => t.id === tid);
    if(!tugas) return;

    const siswaKelas = DB.users().filter(u => u.role === 'siswa' && u.kelas === tugas.kelas);
    const jawaban = DB.jawaban().filter(j => j.tugasId === tid);
    const jmlPG = (tugas.soalPG || []).length;

    let html = '';

    if(siswaKelas.length === 0){
      html = '<tr><td colspan="4" class="col-center mut">Tidak ada siswa.</td></tr>';
    } else {
      siswaKelas.forEach(s => {
        const jw = jawaban.find(j => j.siswaId === s.id);
        let status = '<span class="bd no">Belum</span>';
        let tampil = '-';
        let input = '<input type="number" readonly value="" placeholder="-" style="width:70px;text-align:center;background:#f0f0f0;">';

        if(jw){
          status = '<span class="bd ok">Sudah</span>';

          let benar = 0;
          if(jw.jawabanPG && jmlPG > 0){
            jw.jawabanPG.forEach((a, i) => { if(a === tugas.soalPG[i].kunci) benar++; });
          }
          const nPG = jmlPG > 0 ? Math.round((benar/jmlPG)*100) : 0;

          if(tugas.tipe === 'pg'){
            tampil = `<b>${benar}/${jmlPG}</b> → ${nPG}`;
            input = `<input type="number" class="input-nilai-tugas" data-id="${jw.id}" value="${nPG}" readonly style="width:70px;text-align:center;background:#f0f0f0;">`;
          }
          else if(tugas.tipe === 'essay'){
            tampil = `<button class="btn kecil ghost btn-lihat-jawaban-essay" data-id="${jw.id}" data-tipe="essay">Lihat Jawaban</button>`;
            input = `<input type="number" class="input-nilai-tugas" data-id="${jw.id}" value="${jw.nilai != null ? jw.nilai : ''}" placeholder="0-100" min="0" max="100" style="width:70px;text-align:center;">`;
          }
          else if(tugas.tipe === 'campuran'){
            const nE = jw.nilaiEssay != null ? Number(jw.nilaiEssay) : '';
            const bPG = tugas.bobotPG || 50, bE = tugas.bobotEssay || 50;
            const nA = nE !== '' ? Math.round((nPG*bPG + nE*bE)/100) : '-';

            tampil = `<div style="font-size:12px; line-height:1.8">
              <button class="btn kecil ghost btn-lihat-jawaban-essay" data-id="${jw.id}" data-tipe="campuran" style="margin-bottom:6px">Lihat Jawaban</button><br>
              PG: <b>${nPG}</b> <small class="mut">(bobot ${bPG}%)</small><br>
              Essay: <input type="number" class="input-nilai-essay-tugas"
                data-id="${jw.id}" data-pg="${nPG}" data-bpg="${bPG}" data-bessay="${bE}"
                value="${nE}" placeholder="0-100" min="0" max="100"
                style="width:60px;text-align:center"> <small class="mut">(bobot ${bE}%)</small>
            </div>`;

            input = `<strong class="val-akhir-${jw.id}" style="color:var(--ok); font-size:16px">${nA}</strong>`;
          }
          else {
            tampil = `<button class="btn kecil ghost btn-lihat-jawaban-file" data-id="${jw.id}" data-tipe="upload">Lihat Berkas</button>`;
            input = `<input type="number" class="input-nilai-tugas" data-id="${jw.id}" value="${jw.nilai != null ? jw.nilai : ''}" placeholder="0-100" min="0" max="100" style="width:70px;text-align:center;">`;
          }
        }

        html += `<tr>
          <td><strong>${esc(s.nama)}</strong></td>
          <td class="col-center">${status}</td>
          <td>${tampil}</td>
          <td class="col-center">${input}</td>
        </tr>`;
      });
    }

    const $m = $(`<div class="modal-overlay show">
      <div class="modal-box" style="max-width:800px;max-height:90vh;overflow-y:auto">
        <h3>Nilai: ${esc(tugas.judul)}</h3>
        <p class="mut" style="font-size:12px;margin-bottom:16px">
          ${esc(tugas.kelas)} | ${esc(tugas.mapel)} | ${tugas.tipe.toUpperCase()}
          ${tugas.tipe==='campuran'?` (PG ${tugas.bobotPG}% / Essay ${tugas.bobotEssay}%)`:''}
        </p>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Nama</th><th class="col-center">Status</th><th>Jawaban</th><th class="col-center">Nilai</th></tr></thead>
            <tbody>${html}</tbody>
          </table>
        </div>
        <div class="modal-actions" style="margin-top:16px">
          <button type="button" class="btn ghost" data-tutup>Tutup</button>
          <button type="button" class="btn" id="btn-simpan-nilai" data-tugas="${tid}">Simpan Nilai</button>
        </div>
      </div>
    </div>`);
    $('body').append($m);

    $m.find('.input-nilai-essay-tugas').on('input', function(){
      const jid = $(this).data('id');
      const nPG = Number($(this).data('pg'));
      const bPG = Number($(this).data('bpg'));
      const bE = Number($(this).data('bessay'));
      const v = $(this).val();
      if(v === '' || isNaN(Number(v))){ $m.find(`.val-akhir-${jid}`).text('-'); return; }
      $m.find(`.val-akhir-${jid}`).text(Math.round((nPG*bPG + Number(v)*bE)/100));
    });

    $m.on('click', '[data-tutup]', () => $m.remove());
    $m.on('click', function(e){ if(e.target === this) $m.remove(); });
  });

  $(document).on('click', '.btn-lihat-jawaban-essay, .btn-lihat-jawaban-file', function(){
    const jid = $(this).data('id');
    const tipe = $(this).data('tipe');
    const jw = DB.jawaban().find(j => j.id === jid);
    if(!jw){ toast('Jawaban tidak ditemukan!', 'no'); return; }

    const tugas = DB.tugas().find(t => t.id === jw.tugasId);
    const siswa = DB.users().find(u => u.id === jw.siswaId);
    if(!tugas || !siswa){ toast('Data tidak lengkap!', 'no'); return; }

    let html = '';

    if(tipe === 'essay'){
      html = `
        <div class="info-box" style="margin-bottom:16px">
          <div><b>Instruksi:</b> ${tugas.instruksi || '-'}</div>
        </div>
        <p style="font-weight:600;margin-bottom:8px">Jawaban Siswa:</p>
        <div style="padding:16px;background:#f8fafc;border:1px solid var(--b);border-radius:8px;white-space:pre-wrap;line-height:1.6">${jw.jawabanTeks || '(Kosong)'}</div>
      `;
    }
    else if(tipe === 'campuran'){
      html += `<h4 style="margin:0 0 12px;color:var(--n)">Bagian A — Pilihan Ganda</h4>`;
      (tugas.soalPG || []).forEach((s, i) => {
        const jaw = jw.jawabanPG ? jw.jawabanPG[i] : '-';
        const benar = jaw === s.kunci;
        html += `
          <div style="margin-bottom:10px;padding:12px;border-radius:8px;border:1px solid ${benar?'#10b981':'#ef4444'};background:${benar?'#f0fdf4':'#fef2f2'}">
            <p style="font-size:13px;margin-bottom:4px"><b>Soal ${i+1}:</b> ${esc(s.pertanyaan)}</p>
            <p style="font-size:13px;margin:0">Jawaban: <b>${esc(jaw)}</b> ${benar?'<span style="color:#10b981;font-weight:600">(Benar)</span>':`<span style="color:#ef4444;font-weight:600">(Salah, Kunci: ${esc(s.kunci)})</span>`}</p>
          </div>
        `;
      });

      html += `<h4 style="margin:20px 0 12px;color:var(--n)">Bagian B — Essay</h4>`;
      (tugas.soalEssay || []).forEach((s, i) => {
        const jaw = (jw.jawabanEssay && jw.jawabanEssay[i] && jw.jawabanEssay[i].jawaban) || '(Kosong)';
        html += `
          <div style="margin-bottom:12px;padding:12px;border-radius:8px;border:1px solid var(--b);background:#f8fafc">
            <p style="font-size:13px;margin-bottom:6px"><b>Essay ${i+1}:</b> ${esc(s.pertanyaan)}</p>
            <div style="padding:8px;background:#fff;border:1px solid var(--b);border-radius:4px;white-space:pre-wrap;font-size:13px">${esc(jaw)}</div>
          </div>
        `;
      });
    }
    else if(tipe === 'upload'){
      const namaFile = jw.file || 'jawaban-siswa.pdf';
      const fileData = jw.fileData || '';
      let tombolAksiFile = '';

      if(fileData.startsWith('data:image/')){
        tombolAksiFile = `
          <div style="margin-top:12px;margin-bottom:12px">
            <img src="${fileData}" style="max-width:100%;max-height:350px;border-radius:6px;box-shadow:var(--sh-sm)">
          </div>
          <a href="${fileData}" download="${esc(namaFile)}" class="btn kecil">Unduh Gambar</a>
        `;
      } else if(fileData.startsWith('data:application/pdf')){
        tombolAksiFile = `
          <div style="margin-top:12px;margin-bottom:12px">
            <iframe src="${fileData}" style="width:100%;height:350px;border:1px solid var(--b);border-radius:6px"></iframe>
          </div>
          <a href="${fileData}" download="${esc(namaFile)}" class="btn kecil">Unduh PDF</a>
        `;
      } else if(fileData){
        tombolAksiFile = `
          <a href="${fileData}" download="${esc(namaFile)}" class="btn kecil" style="margin-top:8px">Unduh Berkas (${esc(namaFile)})</a>
        `;
      } else {
        tombolAksiFile = `
          <button type="button" class="btn kecil btn-unduh-jawaban-dummy" data-nama="${esc(namaFile)}" data-tugas="${esc(tugas.judul)}" data-mapel="${esc(tugas.mapel)}" data-siswa="${esc(siswa.nama)}">Unduh Dokumen PDF (${esc(namaFile)})</button>
        `;
      }

      html = `
        <div class="info-box" style="margin-bottom:16px">
          <div><b>Instruksi:</b> ${tugas.instruksi || '-'}</div>
        </div>
        <p style="font-weight:600;margin-bottom:8px">File Jawaban Siswa:</p>
        <div style="padding:16px;background:var(--pri-2);border:1px solid var(--pri-l);border-radius:8px;text-align:center">
          <p style="margin-bottom:8px"><b>${esc(namaFile)}</b></p>
          ${tombolAksiFile}
        </div>
        ${jw.jawabanTeks ? `<p style="margin-top:16px;font-weight:600">Catatan Siswa:</p><div style="padding:12px;background:#f8fafc;border:1px solid var(--b);border-radius:8px">${esc(jw.jawabanTeks)}</div>` : ''}
      `;
    }

    const $m = $(`<div class="modal-overlay show" style="z-index:9999">
      <div class="modal-box" style="max-width:700px;max-height:85vh;overflow-y:auto">
        <h3>Jawaban: ${esc(siswa.nama)}</h3>
        <p class="mut" style="font-size:12px;margin-bottom:16px">${esc(tugas.judul)} | ${esc(tugas.mapel)} | Tipe: ${tugas.tipe.toUpperCase()}</p>
        <div>${html}</div>
        <div class="modal-actions" style="margin-top:20px">
          <button type="button" class="btn" data-tutup-review>Tutup</button>
        </div>
      </div>
    </div>`);
    $('body').append($m);
    $m.on('click', '[data-tutup-review]', () => $m.remove());
    $m.on('click', function(e){ if(e.target === this) $m.remove(); });
  });

  // simpan nilai manual dari guru. untuk campuran: nilai akhir = (nilai PG x bobot PG + nilai essay x bobot essay) / 100
  $(document).on('click', '#btn-simpan-nilai', function(){
    const $m = $(this).closest('.modal-overlay');
    const tid = $(this).data('tugas');
    const tugas = DB.tugas().find(t => t.id === tid);
    let jd = DB.jawaban();

    $m.find('.input-nilai-tugas').each(function(){
      const jid = $(this).data('id'), v = $(this).val();
      if(!jid) return;
      const i = jd.findIndex(j => j.id === jid);
      if(i === -1) return;
      if(tugas.tipe === 'pg'){ jd[i].nilai = Number(v)||0; jd[i].status='dinilai'; }
      else if(clampNilai(v) !== null){ jd[i].nilai = clampNilai(v); jd[i].status='dinilai'; }
    });

    $m.find('.input-nilai-essay-tugas').each(function(){
      const jid = $(this).data('id'), v = $(this).val();
      if(!jid || clampNilai(v) === null) return;
      const i = jd.findIndex(j => j.id === jid);
      if(i === -1) return;
      let benar = 0; const nPGtotal = (tugas.soalPG||[]).length;
      if(jd[i].jawabanPG && nPGtotal > 0){
        jd[i].jawabanPG.forEach((a,k) => { if(a === tugas.soalPG[k].kunci) benar++; });
      }
      const nPG = nPGtotal > 0 ? Math.round((benar/nPGtotal)*100) : 0;
      const nE = clampNilai(v);
      const bPG = tugas.bobotPG||50, bE = tugas.bobotEssay||50;
      jd[i].nilaiPG = nPG; jd[i].nilaiEssay = nE;
      jd[i].nilai = Math.round((nPG*bPG + nE*bE)/100);
      jd[i].status = 'dinilai';
    });

    DB.saveJawaban(jd);
    DB.catatLog(`Nilai tugas ${tid}`);
    toast('Nilai disimpan!', 'ok');
    $m.remove();
  });

  $(document).on('click', '.btn-unduh-jawaban-dummy', function(e){
    e.preventDefault();
    const nama = $(this).data('nama');
    const tgs = $(this).data('tugas');
    const mpl = $(this).data('mapel');
    const ssw = $(this).data('siswa');
    window.unduhBlobPDF(nama, null, tgs, mpl, 'Jawaban Siswa: ' + ssw);
  });
});
