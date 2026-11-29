$(function(){
  if(!$('#form-buat-ujian').length && !$('#tabel-ujian-aktif').length) return;
  const user = requireLogin('guru');
  if(!user) return;

  $(document).on('change', '#form-buat-ujian #ujian-tipe', function(){
    const t = $(this).val();
    if($('#form-buat-ujian').length){
      $('#bobot-wrapper').toggle(t === 'campuran');
    }
    $('#ujian-pg-wrapper').toggle(t === 'pg' || t === 'campuran');
    $('#ujian-essay-wrapper').toggle(t === 'essay' || t === 'campuran');
    if((t==='pg'||t==='campuran') && $('#list-soal-ujian-pg').children().length === 0) tambahSoalUjianPG();
    if((t==='essay'||t==='campuran') && $('#list-soal-ujian-essay').children().length === 0) tambahSoalUjianEssay();
  });

/* komentar: fungsi tambahSoalUjianPG */
  function tambahSoalUjianPG(){
    const i = $('#list-soal-ujian-pg').children().length + 1;
    $('#list-soal-ujian-pg').append(`
      <div class="card soal-ujian-pg" style="margin-bottom:12px; background:var(--bg); padding:16px; border:1px solid var(--b);">
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <b style="color:var(--pri)">Soal PG ${i}</b>
          <button type="button" class="btn kecil merah btn-hapus-soal-ujian">Hapus</button>
        </div>
        <label>Pertanyaan <input type="text" class="uq-text"></label>
        <div class="form-row" style="margin-top:8px">
          <label>A <input type="text" class="uq-a"></label><label>B <input type="text" class="uq-b"></label>
        </div>
        <div class="form-row" style="margin-top:8px">
          <label>C <input type="text" class="uq-c"></label><label>D <input type="text" class="uq-d"></label>
        </div>
        <label style="margin-top:8px; color:var(--pri-d)">Kunci
          <select class="uq-kunci"><option value="A">A</option><option value="B">B</option><option value="C">C</option><option value="D">D</option></select>
        </label>
      </div>
    `);
  }

/* komentar: fungsi tambahSoalUjianEssay */
  function tambahSoalUjianEssay(){
    const i = $('#list-soal-ujian-essay').children().length + 1;
    $('#list-soal-ujian-essay').append(`
      <div class="card soal-ujian-essay" style="margin-bottom:12px; background:var(--bg); padding:16px; border:1px solid var(--b);">
        <div style="display:flex; justify-content:space-between; margin-bottom:8px;">
          <b style="color:var(--pri)">Soal Essay ${i}</b>
          <button type="button" class="btn kecil merah btn-hapus-soal-essay">Hapus</button>
        </div>
        <label>Pertanyaan <textarea rows="3" class="uq-essay-teks"></textarea></label>
      </div>
    `);
  }

  $(document).on('click', '#form-buat-ujian #btn-tambah-soal-ujian', function(){ tambahSoalUjianPG(); });
  $(document).on('click', '#form-buat-ujian #btn-tambah-soal-essay', function(){ tambahSoalUjianEssay(); });
  $(document).on('click', '.btn-hapus-soal-ujian', function(){
    if($('#list-soal-ujian-pg').children().length <= 1){ toast('Minimal 1 soal PG!', 'warn'); return; }
    $(this).closest('.soal-ujian-pg').remove();
  });
  $(document).on('click', '.btn-hapus-soal-essay', function(){
    if($('#list-soal-ujian-essay').children().length <= 1){ toast('Minimal 1 soal Essay!', 'warn'); return; }
    $(this).closest('.soal-ujian-essay').remove();
  });

  // mulai dan tutup = rentang waktu ujian bisa dibuka. durasi = lama pengerjaan tiap siswa (default 60 menit)
  $(document).on('submit', '#form-buat-ujian', function(e){
    e.preventDefault();
    const judul = $('#ujian-judul').val().trim();
    const jenis = $('#ujian-jenis').val();
    const kelas = $('#ujian-kelas').val();
    const mapel = $('#ujian-mapel').val();
    const mulai = $('#ujian-mulai').val();
    const tutup = $('#ujian-tutup').val();
    const tipe = $('#ujian-tipe').val();
    const durasi = parseInt($('#ujian-durasi').val(), 10) || 60;

    if(!judul || !kelas || !mapel || !mulai || !tutup){ toast('Isi semua data!', 'warn'); return; }
    if(mulai >= tutup){ toast('Waktu tutup > mulai!', 'warn'); return; }

    let soalPG = [], soalEssay = [], bobotPG = 0, bobotEssay = 0;

    if(tipe === 'pg' || tipe === 'campuran'){
      let valid = true;
      $('#list-soal-ujian-pg .soal-ujian-pg').each(function(){
        const q = $(this).find('.uq-text').val().trim();
        if(!q) valid = false;
        soalPG.push({
          pertanyaan:q,
          opsi:{A:$(this).find('.uq-a').val().trim(),B:$(this).find('.uq-b').val().trim(),C:$(this).find('.uq-c').val().trim(),D:$(this).find('.uq-d').val().trim()},
          kunci:$(this).find('.uq-kunci').val()
        });
      });
      if(!valid){ toast('Lengkapi soal PG!', 'warn'); return; }
    }

    if(tipe === 'essay' || tipe === 'campuran'){
      let valid = true;
      $('#list-soal-ujian-essay .soal-ujian-essay').each(function(){
        const q = $(this).find('.uq-essay-teks').val().trim();
        if(!q) valid = false;
        soalEssay.push({ pertanyaan:q });
      });
      if(!valid){ toast('Lengkapi soal Essay!', 'warn'); return; }
    }

    if(tipe === 'campuran'){
      bobotPG = parseInt($('#bobot-pg').val(), 10) || 0;
      bobotEssay = parseInt($('#bobot-essay').val(), 10) || 0;
      if(bobotPG + bobotEssay !== 100){ toast(`Bobot harus 100%!`, 'warn'); return; }
    }

    let u = DB.ujian();
    u.unshift({
      id:'U'+Date.now(), guruId:user.id, judul, jenis, kelas, mapel, mulai, tutup,
      tipe, durasi, semester: DB.semesterAktif(), soalPG, soalEssay, bobotPG, bobotEssay, status:'aktif'
    });
    DB.saveUjian(u);
    DB.catatLog(`Buat ujian: ${judul}`);
    toast('Ujian dijadwalkan!', 'ok');

    this.reset();
    $('#list-soal-ujian-pg, #list-soal-ujian-essay').empty();
    $('#ujian-pg-wrapper, #ujian-essay-wrapper, #bobot-wrapper').hide();
    renderTabelUjian();
  });

/* komentar: fungsi renderTabelUjian */
  function renderTabelUjian(){
    const $a = $('#tabel-ujian-aktif'), $b = $('#tabel-ujian-arsip');
    if(!$a.length) return;
    const data = DB.ujian().filter(u => u.guruId === user.id);
    $a.empty(); $b.empty();
    const now = getWaktuLokal();
    let adaA=false, adaB=false;

    data.forEach(u => {
      const lewat = u.tutup <= now;
      const aksi = `<button class="btn kecil ghost btn-lihat-pengumpulan-ujian" data-id="${u.id}">Nilai</button>`;
      if(lewat){
        $b.append(`<tr><td><strong>${esc(u.judul)}</strong></td><td>${u.jenis}</td><td>${esc(u.kelas)}</td>
          <td>${u.tutup.replace('T',' ')}</td><td class="col-center">${aksi}</td></tr>`);
        adaB = true;
      } else {
        $a.append(`<tr><td><strong>${esc(u.judul)}</strong></td><td>${u.jenis}</td><td>${esc(u.kelas)}</td>
          <td>${u.mulai.replace('T',' ')}</td><td>${u.tutup.replace('T',' ')}</td><td class="col-center">${aksi}</td></tr>`);
        adaA = true;
      }
    });
    if(!adaA) $a.append('<tr><td colspan="6" class="col-center mut">Tidak ada ujian aktif.</td></tr>');
    if(!adaB) $b.append('<tr><td colspan="5" class="col-center mut">Belum ada arsip.</td></tr>');
  }
  renderTabelUjian();

  $(document).on('click', '.btn-lihat-pengumpulan-ujian', function(){
    const id = $(this).data('id');
    const u = DB.ujian().find(x => x.id === id);
    if(!u) return;

    const siswa = DB.users().filter(x => x.role === 'siswa' && x.kelas === u.kelas);
    const jw = DB.jawabanUjian().filter(x => x.ujianId === id);
    const nPG = (u.soalPG || []).length;

    let html = '';

    if(siswa.length === 0){
      html = '<tr><td colspan="5" class="col-center mut">Tidak ada siswa.</td></tr>';
    } else {
      siswa.forEach(s => {
        const j = jw.find(x => x.siswaId === s.id);
        let status = '<span class="bd no">Belum</span>';
        let aksi = '-';
        let input = '-';
        let akhir = '-';

        if(j){
          status = '<span class="bd ok">Sudah</span>';

          let benar = 0;
          if(j.jawabanPG && nPG > 0){
            j.jawabanPG.forEach((a, i) => { if(a === u.soalPG[i].kunci) benar++; });
          }
          const nPGval = nPG > 0 ? Math.round((benar/nPG)*100) : 0;

          if(u.tipe === 'pg'){
            aksi = '<span class="mut">Otomatis</span>';
            input = `<strong style="color:var(--pri);font-size:15px">${nPGval}</strong>`;
            akhir = `<strong style="color:var(--ok);font-size:16px">${nPGval}</strong>`;
          }
          else if(u.tipe === 'essay'){
            aksi = `<button class="btn kecil btn-review-jawaban" data-id="${j.id}">Lihat Jawaban</button>`;
            input = `<input type="number" class="input-nilai-ujian" data-id="${j.id}" value="${j.nilai != null ? j.nilai : ''}" placeholder="0-100" min="0" max="100" style="width:70px;text-align:center">`;
            akhir = `<strong class="val-akhir-${j.id}" style="color:var(--ok);font-size:16px">${j.nilai != null ? j.nilai : '-'}</strong>`;
          }
          else if(u.tipe === 'campuran'){
            const bPG = u.bobotPG || 50, bE = u.bobotEssay || 50;
            const nEval = j.nilaiEssay != null ? Number(j.nilaiEssay) : '';
            const tot = nEval !== '' ? Math.round((nPGval*bPG + nEval*bE)/100) : '-';

            aksi = `<button class="btn kecil btn-review-jawaban" data-id="${j.id}">Lihat Jawaban</button>`;

            input = `<div style="display:flex;flex-direction:column;gap:6px;font-size:12px;text-align:center">
              <span>PG: <b style="color:var(--pri)">${nPGval}</b> <small class="mut">(${bPG}%)</small></span>
              <input type="number" class="input-nilai-essay"
                data-id="${j.id}" data-pg="${nPGval}" data-bpg="${bPG}" data-bessay="${bE}"
                value="${nEval}" placeholder="Essay" min="0" max="100"
                style="width:70px;text-align:center">
              <small class="mut">Essay (${bE}%)</small>
            </div>`;

            akhir = `<strong class="val-akhir-${j.id}" style="color:var(--ok);font-size:16px">${tot}</strong>`;
          }
        }

        html += `<tr>
          <td><strong>${esc(s.nama)}</strong></td>
          <td class="col-center">${status}</td>
          <td>${aksi}</td>
          <td class="col-center">${input}</td>
          <td class="col-center">${akhir}</td>
        </tr>`;
      });
    }

    const $m = $(`<div class="modal-overlay show">
      <div class="modal-box" style="max-width:900px;max-height:90vh;overflow-y:auto">
        <h3>Nilai Ujian: ${esc(u.judul)}</h3>
        <p class="mut" style="font-size:12px;margin-bottom:16px">
          ${esc(u.kelas)} | ${u.tipe.toUpperCase()}
          ${u.tipe==='campuran'?` (PG ${u.bobotPG}% / Essay ${u.bobotEssay}%)`:''}
        </p>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>Nama</th><th class="col-center">Status</th><th>Aksi</th><th class="col-center">Input</th><th class="col-center">Akhir</th></tr></thead>
            <tbody>${html}</tbody>
          </table>
        </div>
        <div class="modal-actions" style="margin-top:16px">
          <button type="button" class="btn ghost" data-tutup>Tutup</button>
          <button type="button" class="btn" id="btn-simpan-nilai-ujian" data-ujian="${id}">Simpan</button>
        </div>
      </div>
    </div>`);
    $('body').append($m);

    $m.find('.input-nilai-essay').on('input', function(){
      const jid = $(this).data('id');
      const nPGv = Number($(this).data('pg'));
      const bPG = Number($(this).data('bpg'));
      const bE = Number($(this).data('bessay'));
      const v = $(this).val();
      if(v === '' || isNaN(Number(v))){ $m.find(`.val-akhir-${jid}`).text('-'); return; }
      $m.find(`.val-akhir-${jid}`).text(Math.round((nPGv*bPG + Number(v)*bE)/100));
    });

    $m.find('.input-nilai-ujian').on('input', function(){
      const jid = $(this).data('id');
      $m.find(`.val-akhir-${jid}`).text($(this).val() || '-');
    });

    $m.on('click', '[data-tutup]', () => $m.remove());
    $m.on('click', function(e){ if(e.target === this) $m.remove(); });
  });

  $(document).on('click', '.btn-review-jawaban', function(){
    const jid = $(this).data('id');
    const j = DB.jawabanUjian().find(x => x.id === jid);
    if(!j){ toast('Jawaban tidak ditemukan!', 'no'); return; }

    const u = DB.ujian().find(x => x.id === j.ujianId);
    const s = DB.users().find(x => x.id === j.siswaId);
    if(!u || !s){ toast('Data tidak lengkap!', 'no'); return; }

    let html = '';

    if(u.tipe === 'campuran' && u.soalPG && u.soalPG.length > 0){
      html += `<h4 style="margin:0 0 12px;color:var(--n)">Bagian A — Pilihan Ganda</h4>`;
      u.soalPG.forEach((q, i) => {
        const jaw = j.jawabanPG ? j.jawabanPG[i] : '-';
        const benar = jaw === q.kunci;
        html += `
          <div style="margin-bottom:10px;padding:12px;border-radius:8px;border:1px solid ${benar?'#10b981':'#ef4444'};background:${benar?'#f0fdf4':'#fef2f2'}">
            <p style="font-size:13px;margin-bottom:4px"><b>Soal ${i+1}:</b> ${esc(q.pertanyaan)}</p>
            <p style="font-size:13px;margin:0">Jawaban: <b>${esc(jaw)}</b> ${benar?'<span style="color:#10b981;font-weight:600">(Benar)</span>':`<span style="color:#ef4444;font-weight:600">(Salah, Kunci: ${esc(q.kunci)})</span>`}</p>
          </div>
        `;
      });
    }

    if((u.tipe === 'essay' || u.tipe === 'campuran') && u.soalEssay && u.soalEssay.length > 0){
      html += `<h4 style="margin:${u.tipe==='campuran'?'20px':'0'} 0 12px;color:var(--n)">Bagian ${u.tipe==='campuran'?'B ':''}— Essay</h4>`;
      u.soalEssay.forEach((q, i) => {
        const jaw = (j.jawabanEssay && j.jawabanEssay[i] && j.jawabanEssay[i].jawaban) || '(Kosong)';
        html += `
          <div style="margin-bottom:12px;padding:12px;border-radius:8px;border:1px solid var(--b);background:#f8fafc">
            <p style="font-size:13px;margin-bottom:6px"><b>Essay ${i+1}:</b> ${esc(q.pertanyaan)}</p>
            <div style="padding:8px;background:#fff;border:1px solid var(--b);border-radius:4px;white-space:pre-wrap;font-size:13px;line-height:1.6">${esc(jaw)}</div>
          </div>
        `;
      });
    }

    const $r = $(`<div class="modal-overlay show" style="z-index:9999">
      <div class="modal-box" style="max-width:700px;max-height:85vh;overflow-y:auto">
        <h3>Review Jawaban: ${esc(s.nama)}</h3>
        <p class="mut" style="font-size:12px;margin-bottom:16px">
          ${esc(u.judul)} | ${esc(u.mapel)} | Tipe: ${u.tipe.toUpperCase()}
        </p>
        <div>${html}</div>
        <div class="modal-actions" style="margin-top:20px">
          <button type="button" class="btn" data-tutup-review>Tutup</button>
        </div>
      </div>
    </div>`);
    $('body').append($r);
    $r.on('click', '[data-tutup-review], .modal-overlay', function(e){
      if(e.target === this || $(e.target).data('tutup-review') !== undefined) $r.remove();
    });
  });

  // nilai PG sudah otomatis jadi guru cuma menilai essay. nilai akhir campuran pakai bobot yang diisi waktu ujian dibuat
  $(document).on('click', '#btn-simpan-nilai-ujian', function(){
    const $m = $(this).closest('.modal-overlay');
    const uid = $(this).data('ujian');
    const u = DB.ujian().find(x => x.id === uid);
    let d = DB.jawabanUjian();

    if(u.tipe === 'campuran'){
      $m.find('.input-nilai-essay').each(function(){
        const jid = $(this).data('id'), v = $(this).val();
        if(!jid || clampNilai(v) === null) return;
        const i = d.findIndex(x => x.id === jid);
        if(i === -1) return;
        let benar = 0; const nPGtot = (u.soalPG||[]).length;
        if(d[i].jawabanPG && nPGtot > 0) d[i].jawabanPG.forEach((a,k)=>{ if(a===u.soalPG[k].kunci) benar++; });
        const nPG = nPGtot > 0 ? Math.round((benar/nPGtot)*100) : 0;
        const nE = clampNilai(v);
        const bPG = u.bobotPG||50, bE = u.bobotEssay||50;
        d[i].nilaiPG = nPG; d[i].nilaiEssay = nE;
        d[i].nilai = Math.round((nPG*bPG + nE*bE)/100);
        d[i].status = 'dinilai';
      });
    } else if(u.tipe === 'essay'){
      $m.find('.input-nilai-ujian').each(function(){
        const jid = $(this).data('id'), v = $(this).val();
        if(!jid || clampNilai(v) === null) return;
        const i = d.findIndex(x => x.id === jid);
        if(i !== -1){ d[i].nilai = clampNilai(v); d[i].status = 'dinilai'; }
      });
    } else {
      d.forEach(x => { if(x.ujianId === uid) x.status = 'dinilai'; });
    }

    DB.saveJawabanUjian(d);
    DB.catatLog(`Nilai ujian ${uid}`);
    toast('Nilai disimpan!', 'ok');
    $m.remove();
  });
});
