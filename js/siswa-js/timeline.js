$(function(){
  if(!$('#tl-feed').length) return;
  const user = requireLogin('siswa');
  if(!user) return;

  let filterAktif = 'semua';

/* komentar: fungsi waktuRelatif */
  function waktuRelatif(iso){
    if(!iso) return '-';
    const d = new Date(iso);
    if(isNaN(d)) return '-';
    const diff = Math.floor((Date.now() - d.getTime()) / 1000);
    if(diff < 0) return d.toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' });
    if(diff < 60) return 'baru saja';
    if(diff < 3600) return Math.floor(diff/60) + ' menit lalu';
    if(diff < 86400) return Math.floor(diff/3600) + ' jam lalu';
    if(diff < 604800) return Math.floor(diff/86400) + ' hari lalu';
    return d.toLocaleDateString('id-ID', { day:'numeric', month:'short', year:'numeric' });
  }

/* komentar: fungsi tglPanjang */
  function tglPanjang(iso){
    if(!iso) return '-';
    const d = new Date(iso);
    if(isNaN(d)) return '-';
    return d.toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' });
  }

/* komentar: fungsi renderTugasBelum */
  function renderTugasBelum(){
    const $list = $('#tl-tugas-list');
    const $cnt  = $('#tl-cnt-tugas');
    if(!$list.length) return;

    const hariIni = tglLokal();
    const tugasKelas = DB.tugas().filter(t =>
      t.kelas === user.kelas && t.status === 'aktif' && t.deadline >= hariIni
    );
    const jawabanSiswa = DB.jawaban().filter(j => j.siswaId === user.id);
    const belum = tugasKelas.filter(t => !jawabanSiswa.find(j => j.tugasId === t.id));

    $cnt.text(belum.length);
    $list.empty();

    if(belum.length === 0){
      $list.append('<p class="mut" style="font-size:12px;padding:12px">Tidak ada tugas yang perlu dikerjakan.</p>');
      return;
    }

    belum.sort((a,b) => a.deadline.localeCompare(b.deadline));
    belum.slice(0, 5).forEach(t => {
      $list.append(`
        <div class="activity-item">
          <div class="act-av" style="background:#fde8e8;color:#c1272d">T</div>
          <div class="act-body">
            <p><b>${esc(t.judul)}</b></p>
            <small style="color:#c1272d">${tglPanjang(t.deadline)} · ${esc(t.mapel)}</small>
          </div>
          <a class="btn kecil" href="tugas.html" style="margin-left:auto;align-self:center">Kerjakan</a>
        </div>
      `);
    });
  }

/* komentar: fungsi renderFeed */
  function renderFeed(){
    const $feed = $('#tl-feed');
    if(!$feed.length) return;

    let items = [];

    DB.tugas().forEach(t => {
      if(t.kelas !== user.kelas) return;
      const guru = DB.users().find(u => u.id === t.guruId);
      const namaGuru = guru ? guru.nama : 'Guru';
      const jawabanSiswa = DB.jawaban().find(j => j.tugasId === t.id && j.siswaId === user.id);

      items.push({
        kategori: 'tugas',
        tanggal: t.tanggalDibuat || t.deadline || new Date().toISOString(),
        judul: t.judul,
        deskripsi: `${esc(namaGuru)} menambahkan tugas`,
        av: (namaGuru[0] || 'T').toUpperCase(),
        avBg: 'var(--pri-2)', avColor: 'var(--pri)',
        aksi: jawabanSiswa
          ? `<span class="bd ok">Sudah Dikerjakan</span>`
          : `<a class="btn kecil" href="tugas.html">Kerjakan</a>`
      });
    });

    DB.materi().forEach(m => {
      if(m.kelas !== user.kelas) return;
      const guru = DB.users().find(u => u.id === m.guruId);
      const namaGuru = guru ? guru.nama : 'Guru';

      items.push({
        kategori: 'materi',
        tanggal: m.tanggal || new Date().toISOString(),
        judul: m.judul,
        deskripsi: `${esc(namaGuru)} menambahkan materi`,
        av: (namaGuru[0] || 'T').toUpperCase(),
        avBg: '#dbeafe', avColor: '#2563eb',
        aksi: `<a class="btn kecil ghost" href="materi.html">Lihat Materi</a>`
      });
    });

    DB.berita().forEach(b => {
      items.push({
        kategori: 'berita',
        tanggal: b.tanggal || new Date().toISOString(),
        judul: b.judul || 'Berita',
        deskripsi: 'Admin PKBM menerbitkan berita',
        av: 'A',
        avBg: 'var(--pri-2)', avColor: 'var(--pri)',
        aksi: `<a class="btn kecil ghost" href="#" data-berita-id="${b.id}">Baca</a>`
      });
    });

    if(filterAktif !== 'semua') items = items.filter(i => i.kategori === filterAktif);
    items.sort((a,b) => new Date(b.tanggal) - new Date(a.tanggal));

    $feed.empty();
    if(items.length === 0){
      $feed.append('<p class="mut" style="font-size:12px;padding:12px">Belum ada aktivitas.</p>');
      return;
    }

    items.slice(0, 10).forEach(it => {
      $feed.append(`
        <div class="card" style="margin-bottom:16px">
          <div style="display:flex; gap:12px; align-items:center; margin-bottom:12px">
            <div class="av" style="width:36px;height:36px;background:${it.avBg};color:${it.avColor}">${it.av}</div>
            <div>
              <b>${it.deskripsi}</b><br>
              <small class="mut">${waktuRelatif(it.tanggal)}</small>
            </div>
          </div>
          <h3 style="font-size:15px; margin-bottom:8px">${esc(it.judul)}</h3>
          ${it.aksi}
        </div>
      `);
    });
  }

/* komentar: fungsi renderBeritaList */
  function renderBeritaList(){
    const $list = $('#tl-berita-list');
    if(!$list.length) return;
    const berita = DB.berita().slice().sort((a,b) => new Date(b.tanggal) - new Date(a.tanggal));
    $list.empty();
    if(berita.length === 0){
      $list.append('<p class="mut" style="font-size:12px;padding:12px">Belum ada berita.</p>');
      return;
    }
    berita.slice(0, 5).forEach(b => {
      $list.append(`
        <div class="activity-item">
          <div class="act-body">
            <p><b>${b.judul || 'Berita'}</b></p>
            <small>${tglPanjang(b.tanggal)}</small>
          </div>
        </div>
      `);
    });
  }

  $(document).on('click', '[data-tl-filter]', function(e){
    e.preventDefault();
    $('[data-tl-filter]').removeClass('aktif');
    $(this).addClass('aktif');
    filterAktif = $(this).data('tl-filter');
    renderFeed();
  });

  $(document).on('click', '[data-berita-id]', function(e){
    e.preventDefault();
    const id = $(this).data('berita-id');
    const b = DB.berita().find(x => x.id === id);
    if(!b) return;
    const $m = $(`<div class="modal-overlay show" style="z-index:9999">
      <div class="modal-box" style="max-width:600px">
        <h3 style="margin-bottom:8px">${esc(b.judul)}</h3>
        <p class="mut" style="font-size:12px;margin-bottom:16px">${tglPanjang(b.tanggal)}</p>
        <p style="font-size:14px;line-height:1.6;white-space:pre-wrap">${b.isi || '-'}</p>
        <div class="modal-actions" style="margin-top:16px">
          <button type="button" class="btn ghost" data-tutup-berita>Tutup</button>
        </div>
      </div>
    </div>`);
    $('body').append($m);
    $m.on('click', '[data-tutup-berita]', () => $m.remove());
    $m.on('click', function(e){ if(e.target === this) $m.remove(); });
  });

  renderTugasBelum();
  renderFeed();
  renderBeritaList();
});
