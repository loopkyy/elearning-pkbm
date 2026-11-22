/* =========================================================
   guru-js/materi.js — Logic halaman upload materi
   ========================================================= */
$(function(){
  if(!$('#form-upload-materi').length) return;
  const user = requireLogin('guru');
  if(!user) return;

  $(document).on('change', '#materi-tipe', function(){
    if($(this).val() === 'link'){
      $('#input-file-wrapper').hide();
      $('#input-link-wrapper').show();
    } else {
      $('#input-file-wrapper').show();
      $('#input-link-wrapper').hide();
    }
  });

  function renderTabelMateri(){
    const $tb = $('#tabel-materi');
    if(!$tb.length) return;
    const data = DB.materi().filter(m => m.guruId === user.id);
    $tb.empty();
    if(data.length === 0){
      $tb.append('<tr><td colspan="6" class="col-center mut">Belum ada materi.</td></tr>');
      return;
    }
    const allProgress = DB.materiProgress();
    const allDiskusi = DB.diskusiMateri();

    data.forEach(m => {
      const totalSiswa = DB.users().filter(u => u.role === 'siswa' && u.kelas === m.kelas && u.status === 'aktif').length;
      const selesai = allProgress.filter(p => p.materiId === m.id).length;
      const jmlDiskusi = allDiskusi.filter(d => d.materiId === m.id).length;

      $tb.append(`<tr>
        <td><strong>${esc(m.judul)}</strong></td>
        <td>${esc(m.mapel)}</td>
        <td>${esc(m.kelas)}</td>
        <td class="col-center"><span class="bd ${m.tipe==='link'?'info':'warn'}">${m.tipe.toUpperCase()}</span></td>
        <td class="col-center"><b style="color:var(--ok)">${selesai}</b> / ${totalSiswa} siswa</td>
        <td class="col-center">
          <div style="display:inline-flex; gap:6px">
            <button class="btn kecil ghost btn-buka-diskusi-guru" data-id="${m.id}" data-judul="${esc(m.judul)}">Diskusi (${jmlDiskusi})</button>
            <button class="btn kecil merah btn-hapus-materi" data-id="${m.id}">Hapus</button>
          </div>
        </td>
      </tr>`);
    });
  }
  renderTabelMateri();

  // Modal Diskusi Guru
  $(document).on('click', '.btn-buka-diskusi-guru', function(e){
    e.preventDefault();
    const materiId = $(this).data('id');
    const judul = $(this).data('judul');

    function renderIsiDiskusi(){
      const list = DB.diskusiMateri().filter(d => d.materiId === materiId);
      let html = '';
      if(list.length === 0){
        html = '<p class="mut" style="text-align:center; padding:24px 0">Belum ada pertanyaan dari siswa.</p>';
      } else {
        list.forEach(d => {
          const isMe = d.userId === user.id;
          const isGuru = d.role === 'guru';
          const roleLabel = isGuru ? '<span class="bd ok" style="font-size:10px">Guru</span>' : '<span class="bd info" style="font-size:10px">Siswa</span>';
          const likes = Array.isArray(d.likes) ? d.likes : [];
          const userLiked = likes.includes(user.id);
          const likeCount = likes.length;

          html += `
            <div class="item-diskusi-guru" id="item-diskusi-guru-${d.id}" style="margin-bottom:12px; padding:12px 14px; border-radius:10px; background:${isMe ? 'var(--pri-2)' : 'var(--bg)'}; border:1px solid var(--b)">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px">
                <div style="display:flex; align-items:center; gap:6px">
                  <b style="font-size:13px; color:var(--n)">${esc(d.nama)}</b>
                  ${roleLabel}
                  ${d.edited ? '<small class="mut" style="font-size:10px; font-style:italic">(diedit)</small>' : ''}
                </div>
                <small class="mut" style="font-size:11px">${esc(d.tanggal)}</small>
              </div>
              <div class="konten-pesan-diskusi-guru" style="font-size:13px; line-height:1.5; color:var(--t); margin-bottom:8px">${esc(d.pesan)}</div>

              <div style="display:flex; justify-content:space-between; align-items:center; font-size:12px; border-top:1px dashed var(--b); padding-top:6px">
                <button type="button" class="btn-like-diskusi-guru" data-id="${d.id}" style="background:none; border:none; cursor:pointer; display:inline-flex; align-items:center; gap:4px; color:${userLiked ? '#c1272d' : 'var(--t2)'}; font-size:12px; padding:2px 6px; border-radius:4px">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="${userLiked ? '#c1272d' : 'none'}" stroke="${userLiked ? '#c1272d' : 'currentColor'}" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg> <span>${likeCount > 0 ? likeCount : 'Suka'}</span>
                </button>
                <div style="display:inline-flex; gap:8px">
                  ${isMe ? `<button type="button" class="btn-edit-diskusi-guru" data-id="${d.id}" style="background:none; border:none; cursor:pointer; color:var(--pri); font-size:11px; font-weight:600">Edit</button>` : ''}
                  <button type="button" class="btn-hapus-diskusi-guru" data-id="${d.id}" style="background:none; border:none; cursor:pointer; color:var(--acc); font-size:11px; font-weight:600">Hapus</button>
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
              <h3 style="font-size:16px; margin:0; color:var(--n)">Forum Diskusi &amp; Tanya Jawab</h3>
              <p class="mut" style="font-size:12px; margin:2px 0 0">${esc(judul)}</p>
            </div>
            <button class="btn kecil ghost" data-tutup-diskusi style="padding:4px 10px">&times;</button>
          </div>
          <div id="thread-diskusi-guru" style="padding:16px 20px; overflow-y:auto; flex:1">
            ${renderIsiDiskusi()}
          </div>
          <form id="form-kirim-diskusi-guru" style="padding:12px 16px; border-top:1px solid var(--b); background:var(--bg); display:flex; gap:8px">
            <input type="text" id="input-pesan-diskusi-guru" placeholder="Balas pertanyaan siswa..." required style="flex:1; padding:10px 14px; font-size:13px; border-radius:8px; border:1px solid var(--b)">
            <button type="submit" class="btn kecil" style="padding:10px 18px">Kirim Balasan</button>
          </form>
        </div>
      </div>
    `);

    $('body').append($modal);
    setTimeout(() => {
      const el = document.getElementById('thread-diskusi-guru');
      if(el) el.scrollTop = el.scrollHeight;
    }, 100);

    $modal.on('click', '[data-tutup-diskusi]', () => $modal.remove());
    $modal.on('click', function(e){ if(e.target === this) $modal.remove(); });

    $modal.find('#form-kirim-diskusi-guru').on('submit', function(ev){
      ev.preventDefault();
      const pesan = $('#input-pesan-diskusi-guru').val().trim();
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
      DB.catatLog(`Guru membalas diskusi: ${materiId}`);

      $('#thread-diskusi-guru').html(renderIsiDiskusi());
      $('#input-pesan-diskusi-guru').val('').focus();
      const el = document.getElementById('thread-diskusi-guru');
      if(el) el.scrollTop = el.scrollHeight;
      renderTabelMateri();
    });

    // Like Komentar Guru
    $modal.on('click', '.btn-like-diskusi-guru', function(e){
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
      $('#thread-diskusi-guru').html(renderIsiDiskusi());
    });

    // Edit Komentar Guru
    $modal.on('click', '.btn-edit-diskusi-guru', function(e){
      e.preventDefault();
      const id = $(this).data('id');
      const d = DB.diskusiMateri().find(x => x.id === id);
      if(!d) return;
      const $item = $(`#item-diskusi-guru-${id}`);
      $item.find('.konten-pesan-diskusi-guru').html(`
        <div style="margin-top:6px">
          <textarea class="edit-pesan-guru-input" rows="2" style="width:100%; padding:8px 10px; font-size:13px; border-radius:6px; border:1px solid var(--b); resize:vertical">${esc(d.pesan)}</textarea>
          <div style="display:flex; justify-content:flex-end; gap:6px; margin-top:6px">
            <button type="button" class="btn kecil ghost btn-batal-edit-guru" data-id="${id}">Batal</button>
            <button type="button" class="btn kecil btn-simpan-edit-guru" data-id="${id}">Simpan</button>
          </div>
        </div>
      `);
    });

    $modal.on('click', '.btn-batal-edit-guru', function(e){
      e.preventDefault();
      $('#thread-diskusi-guru').html(renderIsiDiskusi());
    });

    $modal.on('click', '.btn-simpan-edit-guru', function(e){
      e.preventDefault();
      const id = $(this).data('id');
      const teksBaru = $(this).closest('.item-diskusi-guru').find('.edit-pesan-guru-input').val().trim();
      if(!teksBaru){ toast('Pesan tidak boleh kosong!', 'warn'); return; }
      let diskusi = DB.diskusiMateri();
      const idx = diskusi.findIndex(x => x.id === id);
      if(idx === -1) return;
      diskusi[idx].pesan = teksBaru;
      diskusi[idx].edited = true;
      DB.saveDiskusiMateri(diskusi);
      toast('Tanggapan berhasil diperbarui!', 'ok');
      $('#thread-diskusi-guru').html(renderIsiDiskusi());
    });

    // Hapus Komentar (Guru dapat memoderasi komentar)
    $modal.on('click', '.btn-hapus-diskusi-guru', function(e){
      e.preventDefault();
      const id = $(this).data('id');
      konfirmasi('Hapus pesan diskusi ini?', () => {
        let diskusi = DB.diskusiMateri().filter(x => x.id !== id);
        DB.saveDiskusiMateri(diskusi);
        toast('Pesan diskusi dihapus.', 'ok');
        $('#thread-diskusi-guru').html(renderIsiDiskusi());
        renderTabelMateri();
      });
    });
  });

  $(document).on('submit', '#form-upload-materi', function(e){
    e.preventDefault();
    const judul = $('#materi-judul').val().trim();
    const kelas = $('#materi-kelas').val();
    const mapel = $('#materi-mapel').val();
    const tipe = $('#materi-tipe').val();
    const desc = $('#materi-desc').val().trim();

    if(!judul || !kelas || !mapel){ toast('Isi semua data!', 'warn'); return; }

    const $form = $(this);

    if(tipe === 'link'){
      const sumber = $('#materi-link').val().trim();
      if(!sumber){ toast('Link wajib diisi!', 'warn'); return; }

      let d = DB.materi();
      d.unshift({
        id:'M'+Date.now(), guruId:user.id, judul, kelas, mapel, tipe, sumber, desc,
        tanggal: tglLokal()
      });
      DB.saveMateri(d);
      DB.catatLog(`Upload materi: ${judul}`);
      toast('Materi berhasil diunggah!', 'ok');

      $form[0].reset();
      $('#input-file-wrapper').show();
      $('#input-link-wrapper').hide();
      renderTabelMateri();
    } else {
      const f = $('#materi-file')[0].files[0];
      if(!f){ toast('Pilih file materi (PDF/PPT/DOCX)!', 'warn'); return; }

      const allowedExt = ['.pdf', '.ppt', '.pptx', '.doc', '.docx'];
      const fileExt = '.' + f.name.split('.').pop().toLowerCase();
      if(!allowedExt.includes(fileExt)){
        toast('Hanya file dokumen PDF, PPT, atau DOCX yang diizinkan (bukan file .txt)!', 'no');
        return;
      }

      const prosesSimpan = function(fileData){
        let d = DB.materi();
        d.unshift({
          id:'M'+Date.now(),
          guruId:user.id,
          judul,
          kelas,
          mapel,
          tipe,
          sumber: f.name,
          fileData: fileData || null,
          desc,
          tanggal: tglLokal()
        });
        DB.saveMateri(d);
        DB.catatLog(`Upload materi: ${judul}`);
        toast('Materi dokumen berhasil diunggah!', 'ok');

        $form[0].reset();
        $('#input-file-wrapper').show();
        $('#input-link-wrapper').hide();
        renderTabelMateri();
      };

      if(f.size <= 4 * 1024 * 1024){
        const reader = new FileReader();
        reader.onload = function(ev){ prosesSimpan(ev.target.result); };
        reader.onerror = function(){ prosesSimpan(null); };
        reader.readAsDataURL(f);
      } else {
        toast('Ukuran file >4MB, nama file berhasil disimpan.', 'info');
        prosesSimpan(null);
      }
    }
  });

  $(document).on('click', '.btn-hapus-materi', function(){
    const id = $(this).data('id');
    konfirmasi('Hapus materi ini?', () => {
      const d = DB.materi().filter(m => m.id !== id);
      DB.saveMateri(d);
      DB.catatLog(`Hapus materi ${id}`);
      toast('Materi dihapus.', 'ok');
      renderTabelMateri();
    });
  });
});