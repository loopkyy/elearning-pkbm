/* =========================================================
   siswa-js/materi.js — Logic halaman materi siswa
   ========================================================= */
$(function(){
  if(!$('#list-materi-siswa').length) return;
  const user = requireLogin('siswa');
  if(!user) return;

  function updateProgressBar(semuaMateri) {
    const total = semuaMateri.length;
    if(total === 0){
      $('#label-progres-materi').text('0/0 Selesai (0%)');
      $('#bar-progres-materi').css('width', '0%');
      return;
    }
    const materiIds = semuaMateri.map(m => m.id);
    const selesaiCount = DB.materiProgress().filter(p => p.siswaId === user.id && materiIds.includes(p.materiId)).length;
    const persen = Math.round((selesaiCount / total) * 100);
    $('#label-progres-materi').text(`${selesaiCount}/${total} Selesai (${persen}%)`);
    $('#bar-progres-materi').css('width', persen + '%');
  }

  function renderMateriSiswa(filterTipe = 'semua') {
    const $container = $('#list-materi-siswa');
    if(!$container.length) return;

    const semuaMateri = DB.materi().filter(m => m.kelas === user.kelas);
    updateProgressBar(semuaMateri);

    let tampilData = semuaMateri;
    if(filterTipe === 'file') tampilData = semuaMateri.filter(m => m.tipe === 'file');
    else if(filterTipe === 'link') tampilData = semuaMateri.filter(m => m.tipe === 'link');

    $container.empty();
    if(tampilData.length === 0){
      $container.append('<p class="mut" style="grid-column:1/-1">Belum ada materi untuk kelas Anda.</p>');
      return;
    }

    const myProgress = DB.materiProgress().filter(p => p.siswaId === user.id).map(p => p.materiId);
    const allDiskusi = DB.diskusiMateri();

    tampilData.forEach(m => {
      const guru = DB.users().find(u => u.id === m.guruId);
      const namaGuru = guru ? guru.nama : 'Guru';
      const isSelesai = myProgress.includes(m.id);
      const jmlDiskusi = allDiskusi.filter(d => d.materiId === m.id).length;

      let isYouTube = false, ytId = '';
      if(m.tipe === 'link' && m.sumber.includes('youtube.com/watch')) {
        isYouTube = true; ytId = m.sumber.split('v=')[1]?.split('&')[0];
      } else if (m.tipe === 'link' && m.sumber.includes('youtu.be/')) {
        isYouTube = true; ytId = m.sumber.split('youtu.be/')[1]?.split('?')[0];
      }

      if(isYouTube && !/^[\w-]{6,20}$/.test(ytId || '')) isYouTube = false;
      const linkAman = /^https?:\/\//i.test(m.sumber || '');

      let badge = '', tombolAksi = '';
      if(m.tipe === 'file') {
        badge = '<span class="bd warn">Dokumen PDF</span>';
        tombolAksi = `
          <button class="btn kecil btn-preview-pdf" data-id="${m.id}" data-judul="${esc(m.judul)}" data-mapel="${esc(m.mapel)}" style="flex:1">Lihat PDF</button>
          <button class="btn kecil ghost btn-unduh-materi" data-id="${m.id}" data-judul="${esc(m.judul)}" data-mapel="${esc(m.mapel)}" data-file="${esc(m.sumber)}" style="flex:1">Unduh PDF</button>
        `;
      } else if(isYouTube) {
        badge = '<span class="bd no">YouTube</span>';
        tombolAksi = `<button class="btn kecil btn-preview-video" data-judul="${esc(m.judul)}" data-ytid="${ytId}" style="width:100%">Tonton Video</button>`;
      } else if(linkAman) {
        badge = '<span class="bd info">Tautan</span>';
        tombolAksi = `<a class="btn kecil" href="${esc(m.sumber)}" target="_blank" rel="noopener noreferrer" style="width:100%">Buka Tautan</a>`;
      } else {
        badge = '<span class="bd info">Tautan</span>';
        tombolAksi = `<span class="mut" style="font-size:12px">Tautan tidak valid</span>`;
      }

      const statusBelajarBadge = isSelesai
        ? '<span class="bd ok" style="font-size:11px">Selesai</span>'
        : '<span class="bd mut" style="font-size:11px">Belum Selesai</span>';

      const btnSelesaiText = isSelesai
        ? '<button class="btn kecil ghost btn-toggle-selesai" data-id="'+m.id+'" style="border-color:var(--ok); color:var(--ok); font-size:12px">Sudah Dipelajari</button>'
        : '<button class="btn kecil o btn-toggle-selesai" data-id="'+m.id+'" style="font-size:12px">Tandai Selesai</button>';

      $container.append(`
        <div class="card" style="display:flex; flex-direction:column; border:${isSelesai ? '1px solid var(--ok)' : '1px solid var(--b)'}">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px">
            <div style="display:flex; gap:6px; align-items:center">${badge} ${statusBelajarBadge}</div>
            <span class="mut" style="font-size:12px">${tglID(m.tanggal)}</span>
          </div>
          <h2 style="font-size:16px; color:var(--n); margin-bottom:4px">${esc(m.judul)}</h2>
          <p class="mut" style="font-size:13px; margin-bottom:12px"><b>${esc(m.mapel)}</b> | ${esc(namaGuru)}</p>
          <p style="font-size:13px; line-height:1.6; margin-bottom:16px; flex-grow:1">${esc(m.desc) || '-'}</p>
          <div style="display:flex; gap:8px; margin-bottom:10px">${tombolAksi}</div>
          <div style="display:flex; justify-content:space-between; align-items:center; padding-top:12px; border-top:1px dashed var(--b)">
            <button class="btn kecil ghost btn-buka-diskusi" data-id="${m.id}" data-judul="${esc(m.judul)}" style="font-size:12px">
              Diskusi (${jmlDiskusi})
            </button>
            ${btnSelesaiText}
          </div>
        </div>
      `);
    });
  }

  renderMateriSiswa();

  $('.chip-row .chip').on('click', function(e){
    e.preventDefault(); $('.chip-row .chip').removeClass('aktif'); $(this).addClass('aktif');
    renderMateriSiswa($(this).data('filter'));
  });

  // Toggle Selesai Dipelajari
  $(document).on('click', '.btn-toggle-selesai', function(e){
    e.preventDefault();
    const materiId = $(this).data('id');
    let progress = DB.materiProgress();
    const idx = progress.findIndex(p => p.siswaId === user.id && p.materiId === materiId);

    if(idx !== -1){
      progress.splice(idx, 1);
      DB.saveMateriProgress(progress);
      toast('Status materi diubah menjadi belum selesai.', 'warn');
    } else {
      progress.push({
        id: 'MP' + Date.now(),
        siswaId: user.id,
        materiId: materiId,
        tanggal: tglLokal()
      });
      DB.saveMateriProgress(progress);
      toast('Materi telah ditandai selesai dipelajari.', 'ok');
    }
    const filterAktif = $('.chip-row .chip.aktif').data('filter') || 'semua';
    renderMateriSiswa(filterAktif);
  });

  // Modal Diskusi Tanya Jawab
  $(document).on('click', '.btn-buka-diskusi', function(e){
    e.preventDefault();
    const materiId = $(this).data('id');
    const judul = $(this).data('judul');

    function renderIsiDiskusi(){
      const list = DB.diskusiMateri().filter(d => d.materiId === materiId);
      let html = '';
      if(list.length === 0){
        html = '<p class="mut" style="text-align:center; padding:24px 0">Belum ada diskusi untuk materi ini. Jadilah yang pertama bertanya!</p>';
      } else {
        list.forEach(d => {
          const isMe = d.userId === user.id;
          const isGuru = d.role === 'guru';
          const roleLabel = isGuru ? '<span class="bd ok" style="font-size:10px">Guru</span>' : '<span class="bd info" style="font-size:10px">Siswa</span>';
          const likes = Array.isArray(d.likes) ? d.likes : [];
          const userLiked = likes.includes(user.id);
          const likeCount = likes.length;

          html += `
            <div class="item-diskusi" id="item-diskusi-${d.id}" style="margin-bottom:12px; padding:12px 14px; border-radius:10px; background:${isMe ? 'var(--pri-2)' : 'var(--bg)'}; border:1px solid var(--b)">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px">
                <div style="display:flex; align-items:center; gap:6px">
                  <b style="font-size:13px; color:var(--n)">${esc(d.nama)}</b>
                  ${roleLabel}
                  ${d.edited ? '<small class="mut" style="font-size:10px; font-style:italic">(diedit)</small>' : ''}
                </div>
                <small class="mut" style="font-size:11px">${esc(d.tanggal)}</small>
              </div>
              <div class="konten-pesan-diskusi" style="font-size:13px; line-height:1.5; color:var(--t); margin-bottom:8px">${esc(d.pesan)}</div>

              <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; border-top:1px dashed var(--b); padding-top:6px">
                <button type="button" class="btn-like-diskusi" data-id="${d.id}" style="background:none; border:none; cursor:pointer; display:inline-flex; align-items:center; gap:4px; color:${userLiked ? '#c1272d' : 'var(--t2)'}; font-size:12px; padding:2px 6px; border-radius:4px">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="${userLiked ? '#c1272d' : 'none'}" stroke="${userLiked ? '#c1272d' : 'currentColor'}" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg> <span>${likeCount > 0 ? likeCount : 'Suka'}</span>
                </button>
                <div style="display:inline-flex; gap:8px">
                  ${isMe ? `<button type="button" class="btn-edit-diskusi" data-id="${d.id}" style="background:none; border:none; cursor:pointer; color:var(--pri); font-size:11px; font-weight:600">Edit</button>` : ''}
                  ${isMe ? `<button type="button" class="btn-hapus-diskusi" data-id="${d.id}" style="background:none; border:none; cursor:pointer; color:var(--acc); font-size:11px; font-weight:600">Hapus</button>` : ''}
                </div>
              </div>
            </div>
          `;
        });
      }
      return html;
    }

    const $modal = $(`
      <div class="modal-overlay show">
        <div class="modal-box" style="max-width:600px; max-height:85vh; display:flex; flex-direction:column; padding:0; overflow:hidden">
          <div style="padding:16px 20px; border-bottom:1px solid var(--b); display:flex; justify-content:space-between; align-items:center">
            <div>
              <h3 style="font-size:16px; margin:0; color:var(--n)">Forum Tanya Jawab</h3>
              <p class="mut" style="font-size:12px; margin:2px 0 0">${esc(judul)}</p>
            </div>
            <button class="btn kecil ghost" data-tutup-diskusi style="padding:4px 10px">&times;</button>
          </div>
          <div id="thread-diskusi" style="padding:16px 20px; overflow-y:auto; flex:1">
            ${renderIsiDiskusi()}
          </div>
          <form id="form-kirim-diskusi" style="padding:12px 16px; border-top:1px solid var(--b); background:var(--bg); display:flex; gap:8px">
            <input type="text" id="input-pesan-diskusi" placeholder="Tulis pertanyaan atau tanggapan..." required style="flex:1; padding:10px 14px; font-size:13px; border-radius:8px; border:1px solid var(--b)">
            <button type="submit" class="btn kecil" style="padding:10px 18px">Kirim</button>
          </form>
        </div>
      </div>
    `);

    $('body').append($modal);
    setTimeout(() => {
      const el = document.getElementById('thread-diskusi');
      if(el) el.scrollTop = el.scrollHeight;
    }, 100);

    $modal.on('click', '[data-tutup-diskusi]', () => $modal.remove());
    $modal.on('click', function(e){ if(e.target === this) $modal.remove(); });

    $modal.find('#form-kirim-diskusi').on('submit', function(ev){
      ev.preventDefault();
      const pesan = $('#input-pesan-diskusi').val().trim();
      if(!pesan) return;

      const now = new Date();
      const tglJam = now.toISOString().slice(0,10) + ' ' + String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0');

      let diskusi = DB.diskusiMateri();
      diskusi.push({
        id: 'DM' + Date.now(),
        materiId: materiId,
        userId: user.id,
        nama: user.nama,
        role: user.role,
        pesan: pesan,
        tanggal: tglJam
      });
      DB.saveDiskusiMateri(diskusi);
      DB.catatLog(`Tanya jawab materi: ${materiId}`);

      $('#thread-diskusi').html(renderIsiDiskusi());
      $('#input-pesan-diskusi').val('').focus();
      const el = document.getElementById('thread-diskusi');
      if(el) el.scrollTop = el.scrollHeight;

      const filterAktif = $('.chip-row .chip.aktif').data('filter') || 'semua';
      renderMateriSiswa(filterAktif);
    });

    // Like Komentar Diskusi
    $modal.on('click', '.btn-like-diskusi', function(e){
      e.preventDefault();
      const id = $(this).data('id');
      let diskusi = DB.diskusiMateri();
      const idx = diskusi.findIndex(x => x.id === id);
      if(idx === -1) return;
      if(!Array.isArray(diskusi[idx].likes)) diskusi[idx].likes = [];
      const userIndex = diskusi[idx].likes.indexOf(user.id);
      if(userIndex > -1){
        diskusi[idx].likes.splice(userIndex, 1);
      } else {
        diskusi[idx].likes.push(user.id);
      }
      DB.saveDiskusiMateri(diskusi);
      $('#thread-diskusi').html(renderIsiDiskusi());
    });

    // Edit Komentar Diskusi
    $modal.on('click', '.btn-edit-diskusi', function(e){
      e.preventDefault();
      const id = $(this).data('id');
      const d = DB.diskusiMateri().find(x => x.id === id);
      if(!d) return;
      const $item = $(`#item-diskusi-${id}`);
      $item.find('.konten-pesan-diskusi').html(`
        <div style="margin-top:6px">
          <textarea class="edit-pesan-input" rows="2" style="width:100%; padding:8px 10px; font-size:13px; border-radius:6px; border:1px solid var(--b); resize:vertical">${esc(d.pesan)}</textarea>
          <div style="display:flex; justify-content:flex-end; gap:6px; margin-top:6px">
            <button type="button" class="btn kecil ghost btn-batal-edit" data-id="${id}">Batal</button>
            <button type="button" class="btn kecil btn-simpan-edit" data-id="${id}">Simpan</button>
          </div>
        </div>
      `);
    });

    $modal.on('click', '.btn-batal-edit', function(e){
      e.preventDefault();
      $('#thread-diskusi').html(renderIsiDiskusi());
    });

    $modal.on('click', '.btn-simpan-edit', function(e){
      e.preventDefault();
      const id = $(this).data('id');
      const teksBaru = $(this).closest('.item-diskusi').find('.edit-pesan-input').val().trim();
      if(!teksBaru){ toast('Pesan tidak boleh kosong!', 'warn'); return; }
      let diskusi = DB.diskusiMateri();
      const idx = diskusi.findIndex(x => x.id === id);
      if(idx === -1) return;
      diskusi[idx].pesan = teksBaru;
      diskusi[idx].edited = true;
      DB.saveDiskusiMateri(diskusi);
      toast('Pesan diskusi berhasil diperbarui!', 'ok');
      $('#thread-diskusi').html(renderIsiDiskusi());
    });

    // Hapus Komentar Diskusi
    $modal.on('click', '.btn-hapus-diskusi', function(e){
      e.preventDefault();
      const id = $(this).data('id');
      konfirmasi('Yakin ingin menghapus pesan ini?', () => {
        let diskusi = DB.diskusiMateri().filter(x => x.id !== id);
        DB.saveDiskusiMateri(diskusi);
        toast('Pesan dihapus.', 'ok');
        $('#thread-diskusi').html(renderIsiDiskusi());
        const filterAktif = $('.chip-row .chip.aktif').data('filter') || 'semua';
        renderMateriSiswa(filterAktif);
      });
    });
  });

  $(document).on('click', '.btn-preview-pdf', function(e){
    e.preventDefault();
    const id = $(this).data('id');
    const judul = $(this).data('judul');
    const mapel = $(this).data('mapel');
    const m = DB.materi().find(x => x.id === id);

    let pdfSrc = '';
    if(m && m.fileData && m.fileData.startsWith('data:application/pdf')){
      pdfSrc = m.fileData;
    } else {
      const blob = window.createValidPdfBlob(judul, mapel, 'Modul Materi Siswa - PKBM Alimmutamad');
      pdfSrc = URL.createObjectURL(blob);
    }

    bukaPreview(judul, `<iframe src="${pdfSrc}" style="width:850px;max-width:95vw;height:75vh;border:none;border-radius:8px;background:#fff"></iframe>`);
  });

  $(document).on('click', '.btn-preview-video', function(e){
    e.preventDefault();
    bukaPreview($(this).data('judul'), `<iframe src="https://www.youtube.com/embed/${$(this).data('ytid')}?autoplay=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`);
  });

  $(document).on('click', '.btn-unduh-materi', function(e){
    e.preventDefault();
    const id = $(this).data('id');
    const judul = $(this).data('judul');
    const mapel = $(this).data('mapel');
    const namaFile = $(this).data('file') || 'modul-materi.pdf';
    const m = DB.materi().find(x => x.id === id);

    window.unduhBlobPDF(namaFile, m ? m.fileData : null, judul, mapel, 'Modul Materi Siswa');
    toast('Dokumen PDF berhasil diunduh!', 'ok');
  });
});