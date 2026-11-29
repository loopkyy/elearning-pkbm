$(function(){
  if(!$('#tl-feed').length) return;
  const user = requireLogin('guru');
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

/* komentar: fungsi tugasGuru */
  function tugasGuru(){ return DB.tugas().filter(t => t.guruId === user.id); }
/* komentar: fungsi ujianGuru */
  function ujianGuru(){ return DB.ujian().filter(u => u.guruId === user.id); }

/* komentar: fungsi renderPerluDinilai */
  function renderPerluDinilai(){
    const $list = $('#tl-nilai-list');
    const $cnt  = $('#tl-cnt-nilai');
    if(!$list.length) return;

    const tg = tugasGuru(), ug = ujianGuru();
    const tgIds = tg.map(t => t.id), ugIds = ug.map(u => u.id);

    const jwTugasBelum = DB.jawaban().filter(j => tgIds.includes(j.tugasId) && j.status === 'menunggu');
    const jwUjianBelum = DB.jawabanUjian().filter(j => ugIds.includes(j.ujianId) && j.status === 'menunggu');

    const map = {};
    jwTugasBelum.forEach(j => {
      const key = 'T:' + j.tugasId;
      if(!map[key]) map[key] = { tipe:'Tugas', id:j.tugasId, jumlah:0 };
      map[key].jumlah++;
    });
    jwUjianBelum.forEach(j => {
      const key = 'U:' + j.ujianId;
      if(!map[key]) map[key] = { tipe:'Ujian', id:j.ujianId, jumlah:0 };
      map[key].jumlah++;
    });

    const daftar = Object.values(map).sort((a,b) => b.jumlah - a.jumlah);
    $cnt.text(daftar.length);

    $list.empty();
    if(daftar.length === 0){
      $list.append('<p class="mut" style="font-size:12px;padding:12px">Tidak ada yang perlu dinilai.</p>');
      return;
    }

    daftar.slice(0, 5).forEach(d => {
      let judul = '-', kelas = '-';
      if(d.tipe === 'Tugas'){
        const t = tg.find(x => x.id === d.id);
        if(t){ judul = t.judul; kelas = t.kelas; }
      } else {
        const u = ug.find(x => x.id === d.id);
        if(u){ judul = u.judul; kelas = u.kelas; }
      }
      const bgIcon = d.tipe === 'Tugas' ? 'var(--pri-2)' : '#fef3c7';
      const colorIcon = d.tipe === 'Tugas' ? 'var(--pri)' : '#d97706';
      const iconTipe = d.tipe === 'Tugas' ? 'T' : 'U';

      $list.append(`
        <div class="activity-item">
          <div class="act-av" style="background:${bgIcon};color:${colorIcon}">${iconTipe}</div>
          <div class="act-body">
            <p><b>${judul}</b></p>
            <small style="color:#c1272d">${d.jumlah} pengumpulan baru · ${kelas}</small>
          </div>
        </div>
      `);
    });
  }

/* komentar: fungsi renderFeed */
  function renderFeed(){
    const $feed = $('#tl-feed');
    if(!$feed.length) return;

    let items = [];
    const tg = tugasGuru(), ug = ujianGuru();
    const tgIds = tg.map(t => t.id), ugIds = ug.map(u => u.id);

    DB.jawaban().forEach(j => {
      if(!tgIds.includes(j.tugasId)) return;
      const tugas = tg.find(t => t.id === j.tugasId);
      const siswa = DB.users().find(u => u.id === j.siswaId);
      if(!tugas || !siswa) return;
      items.push({
        kategori: 'tugas',
        tanggal: j.tanggal || j.tanggalKumpul || j.createdAt || new Date().toISOString(),
        judul: tugas.judul,
        deskripsi: `${esc(siswa.nama)} mengumpulkan tugas`,
        av: (siswa.nama[0] || 'S').toUpperCase(),
        avBg: 'var(--pri-2)', avColor: 'var(--pri)',
        aksi: j.status === 'menunggu'
          ? `<a class="btn kecil" href="tugas.html">Beri Nilai</a>`
          : `<span class="bd ok">Sudah Dinilai</span>`
      });
    });

    DB.jawabanUjian().forEach(j => {
      if(!ugIds.includes(j.ujianId)) return;
      const ujian = ug.find(u => u.id === j.ujianId);
      const siswa = DB.users().find(u => u.id === j.siswaId);
      if(!ujian || !siswa) return;
      items.push({
        kategori: 'ujian',
        tanggal: j.tanggal || j.tanggalKumpul || j.createdAt || new Date().toISOString(),
        judul: ujian.judul,
        deskripsi: `${esc(siswa.nama)} mengumpulkan ujian`,
        av: (siswa.nama[0] || 'S').toUpperCase(),
        avBg: '#fef3c7', avColor: '#d97706',
        aksi: j.status === 'menunggu'
          ? `<a class="btn kecil" href="ujian.html">Beri Nilai</a>`
          : `<span class="bd ok">Sudah Dinilai</span>`
      });
    });

    DB.berita().forEach(b => {
      items.push({
        kategori: 'berita',
        tanggal: b.tanggal || new Date().toISOString(),
        judul: b.judul || 'Berita',
        deskripsi: 'Admin PKBM menerbitkan berita',
        av: 'A', avBg: 'var(--pri-2)', avColor: 'var(--pri)',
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

  renderPerluDinilai();
  renderFeed();
  renderBeritaList();
});
