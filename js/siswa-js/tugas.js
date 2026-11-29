$(function(){
  if(!$('#tabel-tugas-aktif-siswa').length) return;
  const user = requireLogin('siswa');
  if(!user) return;

/* komentar: fungsi renderTugasSiswa */
  function renderTugasSiswa() {
    const $tbodyAktif = $('#tabel-tugas-aktif-siswa');
    const $tbodyArsip = $('#tabel-tugas-arsip-siswa');
    if(!$tbodyAktif.length) return;

    const semuaTugas = DB.tugas().filter(t => t.kelas === user.kelas);
    const jawabanSiswa = DB.jawaban().filter(j => j.siswaId === user.id);

    $tbodyAktif.empty();
    $tbodyArsip.empty();
    const hariIni = tglLokal();
    let adaAktif = false, adaArsip = false;

    semuaTugas.forEach(t => {
      const jawaban = jawabanSiswa.find(j => j.tugasId === t.id);
      const isLewat = t.deadline < hariIni;
      const isNonaktif = t.status === 'nonaktif';

      let statusBadge = '<span class="bd info">Belum Dikerjakan</span>';
      let aksi = `<button class="btn kecil btn-kerjakan-tugas" data-id="${t.id}">Kerjakan</button>`;

      if(jawaban) {
        statusBadge = jawaban.status === 'dinilai'
          ? '<span class="bd ok">Selesai Dinilai</span>'
          : '<span class="bd warn">Menunggu Nilai</span>';
        aksi = `<span class="mut" style="font-size:12px">Sudah dikumpul</span>`;
      } else if (isLewat || isNonaktif) {
        statusBadge = '<span class="bd no">Ditutup</span>';
        aksi = `<span class="mut" style="font-size:12px">Waktu Habis</span>`;
      }

      let badgeTipe = '';
      if(t.tipe === 'pg') badgeTipe = '<span class="bd info">PG</span>';
      else if(t.tipe === 'essay') badgeTipe = '<span class="bd warn">Essay</span>';
      else if(t.tipe === 'campuran') badgeTipe = '<span class="bd ok">Campuran</span>';
      else badgeTipe = '<span class="bd">Upload</span>';

      if(!isLewat && !isNonaktif) {
        $tbodyAktif.append(`
          <tr>
            <td><strong>${esc(t.judul)}</strong><br><small class="mut">${badgeTipe}</small></td>
            <td>${esc(t.mapel)}</td>
            <td class="col-center" style="color:#c1272d;font-weight:600">${tglID(t.deadline)}</td>
            <td class="col-center">${statusBadge}</td>
            <td class="col-center">${aksi}</td>
          </tr>
        `);
        adaAktif = true;
      } else {
        let nilaiTampil = (jawaban && jawaban.status === 'dinilai' && jawaban.nilai != null)
          ? `<strong style="color:var(--pri)">${jawaban.nilai}</strong>`
          : '-';
        let statusArsip = jawaban
          ? (jawaban.status === 'dinilai' ? '<span class="bd ok">Selesai Dinilai</span>' : '<span class="bd warn">Menunggu Nilai</span>')
          : '<span class="bd no">Tidak Mengumpulkan</span>';

        $tbodyArsip.append(`
          <tr>
            <td><strong>${esc(t.judul)}</strong><br><small class="mut">${badgeTipe}</small></td>
            <td>${esc(t.mapel)}</td>
            <td class="col-center">${nilaiTampil}</td>
            <td class="col-center">${statusArsip}</td>
          </tr>
        `);
        adaArsip = true;
      }
    });

    if(!adaAktif) $tbodyAktif.append('<tr><td colspan="5" class="col-center mut">Tidak ada tugas aktif.</td></tr>');
    if(!adaArsip) $tbodyArsip.append('<tr><td colspan="4" class="col-center mut">Belum ada riwayat tugas.</td></tr>');
  }
  renderTugasSiswa();

  $(document).on('click', '.btn-kerjakan-tugas', function(){
    const tugasId = $(this).data('id');
    const tugas = DB.tugas().find(t => t.id === tugasId);
    if(!tugas) return;

    const keyDraftTugas = 'pkbm_draft_tugas_' + tugas.id + '_' + user.id;
    let savedDraft = null;
    try { savedDraft = JSON.parse(localStorage.getItem(keyDraftTugas)); } catch(e){}

    let isiForm = '';

    if(tugas.tipe === 'pg') {
      let htmlSoal = '<div style="display:grid; gap:20px;">';
      (tugas.soalPG || []).forEach((s, i) => {
        const valDraft = savedDraft && savedDraft.pg ? savedDraft.pg[i] : null;
        htmlSoal += `
          <div class="card" style="padding:20px; border:1px solid var(--b); border-radius:12px; background:#fff;">
            <p style="font-weight:700; font-size:15px; color:var(--n); margin-bottom:16px; line-height:1.5;">
              <span style="color:var(--pri); margin-right:8px;">${i+1}.</span> ${esc(s.pertanyaan)}
            </p>
            <div style="display:grid; gap:10px;">
              ${['A','B','C','D'].map(opt => `
                <label class="opsi-pg" style="display:flex; align-items:center; gap:12px; padding:12px 16px; border:1px solid var(--b); border-radius:8px; cursor:pointer; transition:all 0.2s;">
                  <input type="radio" name="soal-${i}" value="${opt}" ${valDraft === opt ? 'checked' : ''} style="width:18px; height:18px; accent-color:var(--pri);">
                  <span style="font-size:14px; color:var(--t);"><b style="color:var(--n); margin-right:4px;">${opt}.</b> ${esc(s.opsi[opt])}</span>
                </label>
              `).join('')}
            </div>
          </div>
        `;
      });
      htmlSoal += '</div>';
      isiForm = htmlSoal;
    }
    else if (tugas.tipe === 'essay') {
      const draftText = savedDraft && savedDraft.essay ? esc(savedDraft.essay) : '';
      isiForm = `
        <div class="info-box" style="margin-bottom:20px; background:#f8fafc; border-left:4px solid var(--pri);">
          <div style="font-size:14px; color:var(--t); line-height:1.6;"><b>Instruksi:</b><br>${esc(tugas.instruksi)}</div>
        </div>
        <label style="font-weight:600; color:var(--n); margin-bottom:8px; display:block;">Lembar Jawaban Anda</label>
        <textarea id="jawaban-essay" rows="8" required placeholder="Ketik jawaban Anda di sini (tersimpan otomatis)..." style="width:100%; padding:16px; border:1px solid var(--b); border-radius:12px; font-family:inherit; font-size:14px; resize:vertical;">${draftText}</textarea>
      `;
    }
    else if (tugas.tipe === 'campuran') {
      const nPG = (tugas.soalPG || []).length;
      const nE = (tugas.soalEssay || []).length;

      let html = `
        <div class="info-box" style="margin-bottom:20px; background:var(--pri-2); border-left:4px solid var(--pri);">
          <div style="font-size:13px; color:var(--pri-d); line-height:1.6;">
            <b>Tugas Campuran</b><br>
            ${nPG} soal PG (bobot ${tugas.bobotPG}%) + ${nE} soal Essay (bobot ${tugas.bobotEssay}%)
          </div>
        </div>
        <h3 style="margin:20px 0 12px; color:var(--n); font-size:16px;">Bagian A — Pilihan Ganda</h3>
      `;

      (tugas.soalPG || []).forEach((s, i) => {
        html += `
          <div class="card" style="padding:20px; border:1px solid var(--b); border-radius:12px; background:#fff; margin-bottom:16px;">
            <p style="font-weight:700; font-size:15px; color:var(--n); margin-bottom:16px; line-height:1.5;">
              <span style="color:var(--pri); margin-right:8px;">PG ${i+1}.</span> ${esc(s.pertanyaan)}
            </p>
            <div style="display:grid; gap:10px;">
              ${['A','B','C','D'].map(opt => `
                <label class="opsi-pg" style="display:flex; align-items:center; gap:12px; padding:12px 16px; border:1px solid var(--b); border-radius:8px; cursor:pointer; transition:all 0.2s;">
                  <input type="radio" name="soal-pg-${i}" value="${opt}" style="width:18px; height:18px; accent-color:var(--pri);">
                  <span style="font-size:14px; color:var(--t);"><b style="color:var(--n); margin-right:4px;">${opt}.</b> ${esc(s.opsi[opt])}</span>
                </label>
              `).join('')}
            </div>
          </div>
        `;
      });

      html += `<h3 style="margin:24px 0 12px; color:var(--n); font-size:16px;">Bagian B — Essay</h3>`;

      (tugas.soalEssay || []).forEach((s, i) => {
        html += `
          <div class="card" style="padding:20px; border:1px solid var(--b); border-radius:12px; background:#fff; margin-bottom:16px;">
            <p style="font-weight:700; font-size:15px; color:var(--n); margin-bottom:12px; line-height:1.5;">
              <span style="color:var(--pri); margin-right:8px;">Essay ${i+1}.</span> ${esc(s.pertanyaan)}
            </p>
            <textarea class="jawab-essay-campuran" data-idx="${i}" rows="4" placeholder="Ketik jawaban..." style="width:100%; padding:12px; border:1px solid var(--b); border-radius:8px; font-family:inherit; font-size:14px;"></textarea>
          </div>
        `;
      });

      isiForm = html;
    }
    else {
      const lampiranSoalHtml = tugas.fileLampiran ? `
        <div style="margin-bottom:16px; padding:14px 16px; background:var(--pri-2); border-radius:10px; border:1px solid var(--b); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px">
          <div>
            <b style="font-size:13px; color:var(--n); display:block">Berkas Lampiran Soal dari Guru:</b>
            <span class="mut" style="font-size:12px">${esc(tugas.fileLampiran)}</span>
          </div>
          <a href="${tugas.fileLampiranData || '#'}" download="${esc(tugas.fileLampiran)}" class="btn kecil" style="display:inline-flex; align-items:center; gap:6px">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Unduh Berkas Soal
          </a>
        </div>
      ` : '';

      isiForm = `
        <div class="info-box" style="margin-bottom:20px; background:#f8fafc; border-left:4px solid var(--pri);">
          <div style="font-size:14px; color:var(--t); line-height:1.6;"><b>Instruksi:</b><br>${tugas.instruksi || '-'}</div>
        </div>
        ${lampiranSoalHtml}
        <div class="dropzone" style="border:2px dashed var(--pri-l); background:var(--pri-2); padding:40px 20px; text-align:center; border-radius:12px;">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--pri)" stroke-width="2" style="margin:0 auto 12px; display:block;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
          <input type="file" id="jawaban-file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" required style="display:block; margin:0 auto; font-size:14px;">
          <p class="mut" style="font-size:12px; margin-top:12px;">Format: PDF, DOCX, JPG (Maks 5MB)</p>
        </div>
      `;
    }

    const $modal = $(`
      <div class="modal-overlay show" style="backdrop-filter:blur(4px); background:rgba(15,30,58,0.7);">
        <div class="modal-box" style="max-width:800px; max-height:90vh; display:flex; flex-direction:column; padding:0; overflow:hidden; border-radius:16px;">
          <div style="padding:24px; border-bottom:1px solid var(--b); background:#fff;">
            <h3 style="margin:0 0 8px 0; font-size:20px; color:var(--n);">${esc(tugas.judul)}</h3>
            <div style="display:flex; gap:16px; font-size:13px; color:var(--t2);">
              <span><b style="color:var(--t);">Mapel:</b> ${esc(tugas.mapel)}</span>
              <span><b style="color:var(--t);">Deadline:</b> <span style="color:#c1272d; font-weight:700;">${tglID(tugas.deadline)}</span></span>
              <span><b style="color:var(--t);">Tipe:</b> ${tugas.tipe.toUpperCase()}</span>
            </div>
          </div>
          <div style="padding:24px; overflow-y:auto; flex:1; background:var(--bg);">
            <form id="form-kerjakan-tugas">${isiForm}</form>
          </div>
          <div style="padding:20px 24px; border-top:1px solid var(--b); background:#fff; display:flex; justify-content:flex-end; gap:12px;">
            <button type="button" class="btn ghost" data-tutup>Batal</button>
            <button type="submit" form="form-kerjakan-tugas" class="btn" style="padding:10px 24px;">Kumpulkan Jawaban</button>
          </div>
        </div>
      </div>
    `);

    $('body').append($modal);

    $modal.find('.opsi-pg').on('mouseenter', function(){
      if(!$(this).find('input').is(':checked')) $(this).css('background', 'var(--pri-2)');
    }).on('mouseleave', function(){
      if(!$(this).find('input').is(':checked')) $(this).css('background', '#fff');
    });

    $modal.find('input[type="radio"]').on('change', function(){
      $modal.find('.opsi-pg').css('background', '#fff').css('border-color', 'var(--b)');
      $(this).closest('.opsi-pg').css('background', 'var(--pri-2)').css('border-color', 'var(--pri)');
    });

    // jawaban disimpan otomatis ke localStorage biar ga hilang kalau halaman kebuka ulang
/* komentar: fungsi simpanDrafTugas */
    function simpanDrafTugas(){
      const draft = { pg: {}, essay: $('#jawaban-essay').val() || '', campuran: {} };
      $modal.find('input[type="radio"]:checked').each(function(){
        draft.pg[$(this).attr('name')] = $(this).val();
      });
      $modal.find('.jawab-essay-campuran').each(function(){
        draft.campuran[$(this).data('idx')] = $(this).val();
      });
      localStorage.setItem(keyDraftTugas, JSON.stringify(draft));
    }
    $modal.on('change', 'input[type="radio"]', simpanDrafTugas);
    $modal.on('input', 'textarea', simpanDrafTugas);

    $modal.on('click', '[data-tutup]', function(){ $modal.remove(); });
    $modal.on('click', function(e){ if(e.target === this) $modal.remove(); });

    // satu siswa cuma bisa mengumpulkan sekali per tugas
    $modal.find('#form-kerjakan-tugas').on('submit', function(e){
      e.preventDefault();
      if(DB.jawaban().find(j => j.tugasId === tugas.id && j.siswaId === user.id)){
        toast('Anda sudah mengumpulkan tugas ini.', 'warn'); $modal.remove(); renderTugasSiswa(); return;
      }

      let newJawaban = {
        id: 'J' + Date.now(),
        tugasId: tugas.id,
        siswaId: user.id,
        tanggal: tglLokal(),
        status: 'menunggu',
        nilai: null
      };

      if(tugas.tipe === 'pg') {
        // PG dinilai otomatis: jumlah benar dibagi jumlah soal x 100, statusnya langsung dinilai
        let jawabanPG = [], lengkap = true, benar = 0;
        for(let i = 0; i < tugas.soalPG.length; i++) {
          const dipilih = $(`input[name="soal-${i}"]:checked`).val();
          if(!dipilih) { lengkap = false; break; }
          jawabanPG.push(dipilih);
          if(dipilih === tugas.soalPG[i].kunci) benar++;
        }
        if(!lengkap) { toast('Ada soal yang belum dijawab!', 'warn'); return; }

        newJawaban.jawabanPG = jawabanPG;
        newJawaban.nilai = tugas.soalPG.length ? Math.round((benar / tugas.soalPG.length) * 100) : 0;
        newJawaban.nilaiPG = newJawaban.nilai;
        newJawaban.status = 'dinilai';
      }
      else if(tugas.tipe === 'essay') {
        const teks = $('#jawaban-essay').val().trim();
        if(!teks) { toast('Jawaban tidak boleh kosong!', 'warn'); return; }
        newJawaban.jawabanTeks = teks;
      }
      // campuran: PG langsung dinilai, essay nunggu guru. nilai akhir masih null sampai guru selesai menilai essay
      else if(tugas.tipe === 'campuran') {
        let jawabanPG = [], lengkapPG = true, benar = 0;
        for(let i = 0; i < tugas.soalPG.length; i++) {
          const dipilih = $(`input[name="soal-pg-${i}"]:checked`).val();
          if(!dipilih) { lengkapPG = false; break; }
          jawabanPG.push(dipilih);
          if(dipilih === tugas.soalPG[i].kunci) benar++;
        }
        if(!lengkapPG) { toast('Ada soal PG yang belum dijawab!', 'warn'); return; }

        let jawabanEssay = [], lengkapEssay = true;
        $modal.find('.jawab-essay-campuran').each(function(){
          const t = $(this).val().trim();
          if(!t) lengkapEssay = false;
          jawabanEssay.push({ jawaban: t });
        });
        if(!lengkapEssay) { toast('Ada soal Essay yang belum dijawab!', 'warn'); return; }

        const nPG = tugas.soalPG.length;
        const nilaiPG = nPG > 0 ? Math.round((benar / nPG) * 100) : 0;

        newJawaban.jawabanPG = jawabanPG;
        newJawaban.jawabanEssay = jawabanEssay;
        newJawaban.nilaiPG = nilaiPG;
        newJawaban.nilaiEssay = null;
        newJawaban.nilai = null;
        newJawaban.status = 'menunggu';
      }
      else {
        const file = $('#jawaban-file')[0].files[0];
        if(!file) { toast('Pilih file terlebih dahulu!', 'warn'); return; }

        // cuma terima PDF, Word, atau gambar
        const allowedExt = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'];
        const ext = '.' + file.name.split('.').pop().toLowerCase();
        if(!allowedExt.includes(ext)){
          toast('Format file tidak didukung! Gunakan PDF, DOCX, atau Gambar (bukan .txt).', 'no');
          return;
        }

        const simpanDanSelesai = function(fileData){
          newJawaban.file = file.name;
          newJawaban.fileData = fileData || null;

          let semuaJawaban = DB.jawaban();
          semuaJawaban.unshift(newJawaban);
          DB.saveJawaban(semuaJawaban);

          DB.catatLog(`Kumpul tugas: ${tugas.judul}`);
          toast('Tugas berhasil dikumpulkan! Menunggu penilaian.', 'ok');

          localStorage.removeItem(keyDraftTugas);
          $modal.remove();
          renderTugasSiswa();
          updateBadgeTugas();
        };

        if(file.size <= 4 * 1024 * 1024){
          const reader = new FileReader();
          reader.onload = function(ev){ simpanDanSelesai(ev.target.result); };
          reader.onerror = function(){ simpanDanSelesai(null); };
          reader.readAsDataURL(file);
        } else {
          toast('File >4MB, nama file berhasil disimpan.', 'info');
          simpanDanSelesai(null);
        }
        return;
      }

      let semuaJawaban = DB.jawaban();
      semuaJawaban.unshift(newJawaban);
      DB.saveJawaban(semuaJawaban);

      DB.catatLog(`Kumpul tugas: ${tugas.judul}`);

      if(tugas.tipe === 'pg') {
        toast(`Tugas dikumpulkan! Nilai otomatis: ${newJawaban.nilai}`, 'ok');
      } else {
        toast('Tugas berhasil dikumpulkan! Menunggu penilaian.', 'ok');
      }

      localStorage.removeItem(keyDraftTugas);
      $modal.remove();
      renderTugasSiswa();
      updateBadgeTugas();
    });
  });
});
