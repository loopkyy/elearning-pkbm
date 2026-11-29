$(function(){
  if(!$('#tabel-ujian-aktif-siswa').length) return;
  const user = requireLogin('siswa');
  if(!user) return;

/* komentar: fungsi getWaktuLokal */
  function getWaktuLokal() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  }

/* komentar: fungsi renderUjianSiswa */
  function renderUjianSiswa() {
    const $tbodyAktif = $('#tabel-ujian-aktif-siswa');
    const $tbodyArsip = $('#tabel-ujian-arsip-siswa');
    if(!$tbodyAktif.length) return;

    const semuaUjian = DB.ujian().filter(u => u.kelas === user.kelas);
    const jawabanSiswa = DB.jawabanUjian().filter(j => j.siswaId === user.id);

    $tbodyAktif.empty();
    $tbodyArsip.empty();
    const now = getWaktuLokal();

    let adaAktif = false, adaArsip = false;

    semuaUjian.forEach(u => {
      const jawaban = jawabanSiswa.find(j => j.ujianId === u.id);
      const isLewat = u.tutup <= now;
      const isMulai = u.mulai <= now;

      if(!isLewat) {
        let aksi = '';
        let statusText = '';

        if(jawaban) {
          statusText = '<span class="bd ok">Selesai</span>';
          aksi = `<span class="mut" style="font-size:12px">Sudah Ujian</span>`;
        } else if(isMulai) {
          statusText = '<span class="bd warn">Sedang Berlangsung</span>';
          aksi = `<button class="btn kecil btn-mulai-ujian" data-id="${u.id}">Mulai Ujian</button>`;
        } else {
          statusText = '<span class="bd info">Belum Dimulai</span>';
          aksi = `<button class="btn kecil disabled" disabled>Belum Waktunya</button>`;
        }

        $tbodyAktif.append(`
          <tr>
            <td><strong>${esc(u.judul)}</strong><br><small class="mut">${u.jenis}</small></td>
            <td>${esc(u.mapel)}</td>
            <td>
              <b style="color:var(--pri)">${u.mulai.replace('T', ' ')}</b><br>
              <small class="mut">s/d ${u.tutup.replace('T', ' ')}</small>
            </td>
            <td class="col-center">${statusText}</td>
            <td class="col-center">${aksi}</td>
          </tr>
        `);
        adaAktif = true;
      } else {
        let nilaiTampil = jawaban && jawaban.nilai != null ? `<strong style="color:var(--pri)">${jawaban.nilai}</strong>` : '-';
        $tbodyArsip.append(`
          <tr>
            <td><strong>${esc(u.judul)}</strong></td>
            <td>${esc(u.mapel)}</td>
            <td class="col-center">${nilaiTampil}</td>
            <td class="col-center">${jawaban ? '<span class="bd ok">Selesai</span>' : '<span class="bd no">Tidak Ikut</span>'}</td>
          </tr>
        `);
        adaArsip = true;
      }
    });

    if(!adaAktif) $tbodyAktif.append('<tr><td colspan="5" class="col-center mut">Tidak ada ujian aktif.</td></tr>');
    if(!adaArsip) $tbodyArsip.append('<tr><td colspan="4" class="col-center mut">Belum ada riwayat ujian.</td></tr>');
  }
  renderUjianSiswa();

  // batas waktu ujian siswa = yang lebih cepat antara jam tutup ujian dan (waktu mulai siswa + durasi)
  let timerInterval;
  let paksaKumpul = false;

  $(document).on('click', '.btn-mulai-ujian', function(){
    const id = $(this).data('id');
    const ujian = DB.ujian().find(u => u.id === id);
    if(!ujian) return;

    const now = Date.now();
    const durasiMenit = ujian.durasi || 60;
    // waktu mulai disimpan, jadi kalau halaman di-refresh timer ga mulai dari awal lagi
    const keyStart = 'pkbm_start_ujian_' + ujian.id + '_' + user.id;
    const keyDraft = 'pkbm_draft_ujian_' + ujian.id + '_' + user.id;

    let waktuMulaiMhs = localStorage.getItem(keyStart);
    if(!waktuMulaiMhs){
      waktuMulaiMhs = now;
      localStorage.setItem(keyStart, waktuMulaiMhs);
    } else {
      waktuMulaiMhs = parseInt(waktuMulaiMhs, 10);
    }

    const batasIndividual = waktuMulaiMhs + (durasiMenit * 60 * 1000);
    const waktuTutupUjian = new Date(ujian.tutup).getTime();
    // ambil yang paling cepat habis
    const deadlineUjian = Math.min(waktuTutupUjian, batasIndividual);

    let sisaWaktu = deadlineUjian - now;

    if(sisaWaktu <= 0) {
      toast('Waktu ujian Anda sudah habis!', 'no');
      localStorage.removeItem(keyStart);
      localStorage.removeItem(keyDraft);
      return;
    }

    let savedDraft = null;
    try {
      savedDraft = JSON.parse(localStorage.getItem(keyDraft));
    } catch(e){}

    let htmlSoal = '';

    if(ujian.tipe === 'pg' || ujian.tipe === 'campuran') {
      ujian.soalPG.forEach((s, i) => {
        const valDraft = savedDraft && savedDraft.pg ? savedDraft.pg[i] : null;
        htmlSoal += `
          <div class="card" style="padding:20px; border:1px solid var(--b); border-radius:12px; margin-bottom:16px; background:#fff;">
            <p style="font-weight:700; font-size:15px; color:var(--n); margin-bottom:16px;">
              <span style="color:var(--pri); margin-right:8px;">${i+1}.</span> ${esc(s.pertanyaan)}
            </p>
            <div style="display:grid; gap:10px;">
              ${['A','B','C','D'].map(opt => {
                const checked = valDraft === opt ? 'checked' : '';
                const bgStyle = valDraft === opt ? 'background:var(--pri-2);border-color:var(--pri);' : '';
                return `
                <label class="opsi-pg" style="display:flex; align-items:center; gap:12px; padding:12px 16px; border:1px solid var(--b); border-radius:8px; cursor:pointer; ${bgStyle}">
                  <input type="radio" name="soal-pg-${i}" value="${opt}" ${checked} style="width:18px; height:18px; accent-color:var(--pri);">
                  <span style="font-size:14px;"><b>${opt}.</b> ${esc(s.opsi[opt])}</span>
                </label>
              `;}).join('')}
            </div>
          </div>
        `;
      });
    }

    if(ujian.tipe === 'essay' || ujian.tipe === 'campuran') {
      ujian.soalEssay.forEach((s, i) => {
        const textDraft = savedDraft && savedDraft.essay && savedDraft.essay[i] ? esc(savedDraft.essay[i]) : '';
        htmlSoal += `
          <div class="card" style="padding:20px; border:1px solid var(--b); border-radius:12px; margin-bottom:16px; background:#fff;">
            <p style="font-weight:700; font-size:15px; color:var(--n); margin-bottom:16px;">
              <span style="color:var(--pri); margin-right:8px;">Essay ${i+1}.</span> ${esc(s.pertanyaan)}
            </p>
            <textarea class="jawab-essay" data-idx="${i}" rows="4" placeholder="Ketik jawaban Anda di sini (tersimpan otomatis)..." style="width:100%; padding:12px; border:1px solid var(--b); border-radius:8px; font-family:inherit; font-size:14px;">${textDraft}</textarea>
          </div>
        `;
      });
    }

    const $modal = $(`
      <div class="modal-overlay show" style="background:rgba(15,30,58,0.9);">
        <div class="modal-box" style="max-width:900px; height:95vh; display:flex; flex-direction:column; padding:0; overflow:hidden; border-radius:16px;">
          <div style="padding:16px 24px; border-bottom:2px solid var(--b); background:#fff; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
            <div>
              <h3 style="margin:0; font-size:17px; color:var(--n);">${esc(ujian.judul)}</h3>
              <p style="margin:3px 0 0; font-size:12px; color:var(--t2);">${esc(ujian.mapel)} | ${ujian.jenis} · Durasi: ${durasiMenit} menit</p>
            </div>
            <div style="display:flex; align-items:center; gap:12px;">
              <span id="status-autosave" style="font-size:12px; color:var(--ok); font-weight:600; display:none"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-1px"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg> Draf tersimpan</span>
              <div style="text-align:right;">
                <p style="margin:0; font-size:11px; color:var(--t2);">Sisa Waktu</p>
                <h2 id="timer-ujian" style="margin:0; font-size:22px; color:#c1272d; font-weight:800; font-family:monospace;">--:--</h2>
              </div>
            </div>
          </div>
          <div style="padding:24px; overflow-y:auto; flex:1; background:var(--bg);">
            <form id="form-ujian">
              ${htmlSoal}
            </form>
          </div>
          <div style="padding:16px 24px; border-top:1px solid var(--b); background:#fff; display:flex; justify-content:space-between; align-items:center;">
            <small class="mut" style="font-size:12px">Jawaban disimpan secara otomatis ke peramban.</small>
            <button type="submit" form="form-ujian" class="btn" style="padding:10px 32px;">Selesai & Kumpulkan</button>
          </div>
        </div>
      </div>
    `);

    $('body').append($modal);

    // tiap detik hitung sisa waktu. kalau habis jawaban dikumpulkan otomatis, paksaKumpul biar soal yang kosong tetap lolos validasi
/* komentar: fungsi updateTimer */
    function updateTimer() {
      const skr = Date.now();
      const sisa = deadlineUjian - skr;

      if(sisa <= 0) {
        clearInterval(timerInterval);
        $('#timer-ujian').text('00:00');
        toast('Waktu pengerjaan habis! Jawaban otomatis dikumpulkan.', 'warn');
        paksaKumpul = true;
        $modal.find('#form-ujian').submit();
        return;
      }

      const jam = Math.floor(sisa / 3600000);
      const menit = Math.floor((sisa % 3600000) / 60000);
      const detik = Math.floor((sisa % 60000) / 1000);

      $('#timer-ujian').text((jam > 0 ? String(jam).padStart(2, '0') + ':' : '') +
        `${String(menit).padStart(2, '0')}:${String(detik).padStart(2, '0')}`);
    }

    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);

/* komentar: fungsi simpanDrafUjian */
    function simpanDrafUjian(){
      const draft = { pg: {}, essay: {} };
      $modal.find('input[type="radio"]:checked').each(function(){
        const name = $(this).attr('name');
        const idx = name.replace('soal-pg-', '');
        draft.pg[idx] = $(this).val();
      });
      $modal.find('.jawab-essay').each(function(){
        const idx = $(this).data('idx');
        draft.essay[idx] = $(this).val();
      });
      localStorage.setItem(keyDraft, JSON.stringify(draft));
      $('#status-autosave').stop(true, true).fadeIn().delay(1200).fadeOut();
    }

    $modal.find('.opsi-pg').on('mouseenter', function(){
      if(!$(this).find('input').is(':checked')) $(this).css('background', 'var(--pri-2)');
    }).on('mouseleave', function(){
      if(!$(this).find('input').is(':checked')) $(this).css('background', '#fff');
    });

    $modal.find('input[type="radio"]').on('change', function(){
      $modal.find('.opsi-pg').css('background', '#fff').css('border-color', 'var(--b)');
      $(this).closest('.opsi-pg').css('background', 'var(--pri-2)').css('border-color', 'var(--pri)');
      simpanDrafUjian();
    });

    $modal.find('.jawab-essay').on('input', simpanDrafUjian);

    $modal.find('#form-ujian').on('submit', function(e){
      e.preventDefault();
      if(DB.jawabanUjian().find(j => j.ujianId === ujian.id && j.siswaId === user.id)) return;

      let jawabanPG = [];
      let jawabanEssay = [];
      let valid = true;
      let benar = 0;

      if(ujian.tipe === 'pg' || ujian.tipe === 'campuran') {
        for(let i=0; i<ujian.soalPG.length; i++) {
          const dipilih = $(`input[name="soal-pg-${i}"]:checked`).val();
          if(!dipilih) { valid = false; jawabanPG.push(null); continue; }
          jawabanPG.push(dipilih);
          if(dipilih === ujian.soalPG[i].kunci) benar++;
        }
      }

      if(ujian.tipe === 'essay' || ujian.tipe === 'campuran') {
        $modal.find('.jawab-essay').each(function(){
          const teks = $(this).val().trim();
          if(!teks) valid = false;
          jawabanEssay.push({ jawaban: teks });
        });
      }

      // kalau dikumpulkan manual semua soal harus dijawab, kalau karena waktu habis dikumpulkan apa adanya
      if(!valid && !paksaKumpul) {
        toast('Harap jawab semua soal sebelum mengumpulkan!', 'warn');
        return;
      }

      const nilaiPG = (ujian.soalPG && ujian.soalPG.length > 0)
        ? Math.round((benar / ujian.soalPG.length) * 100)
        : null;

      // tipe PG langsung dapat nilai, campuran dan essay nunggu dinilai guru
      let nilaiAkhir = null;
      let statusAkhir = 'menunggu';

      if(ujian.tipe === 'pg') {
        nilaiAkhir = nilaiPG;
        statusAkhir = 'dinilai';
      } else if (ujian.tipe === 'campuran') {
        nilaiAkhir = null;
        statusAkhir = 'menunggu';
      }

      let newJawaban = {
        id: 'J' + Date.now(),
        ujianId: ujian.id,
        siswaId: user.id,
        tanggal: tglLokal(),
        jawabanPG: jawabanPG,
        jawabanEssay: jawabanEssay,
        nilaiPG: nilaiPG,
        nilaiEssay: null,
        nilai: nilaiAkhir,
        status: statusAkhir
      };

      let semuaJawaban = DB.jawabanUjian();
      semuaJawaban.unshift(newJawaban);
      DB.saveJawabanUjian(semuaJawaban);

      DB.catatLog(`Menyelesaikan ujian: ${ujian.judul}`);

      clearInterval(timerInterval);

      if(ujian.tipe === 'pg') {
        toast(`Ujian selesai! Nilai otomatis: ${nilaiAkhir}`, 'ok');
      } else {
        toast('Ujian berhasil dikumpulkan! Menunggu penilaian guru.', 'ok');
      }

      localStorage.removeItem(keyStart);
      localStorage.removeItem(keyDraft);

      $modal.remove();
      renderUjianSiswa();
    });
  });
});
