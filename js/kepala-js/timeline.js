/* =========================================================
   kepala-js/timeline.js — Logic halaman timeline kepala
   ========================================================= */
$(function(){
  if(!$('#tl-feed').length) return;
  const user = requireLogin('kepala');
  if(!user) return;

  let filterAktif = 'semua';

  // ===== 1. PERLU DIVALIDASI =====
  function renderPerluValidasi(){
    const $list = $('#tl-validasi-list');
    const $cnt  = $('#tl-cnt-validasi');
    if(!$list.length) return;

    const data = DB.validasi().filter(v => v.status === 'menunggu');
    $cnt.text(data.length);

    $list.empty();
    if(data.length === 0){
      $list.append('<p class="mut" style="font-size:12px;padding:12px">Tidak ada yang perlu divalidasi.</p>');
      return;
    }

    data.slice(0, 5).forEach(v => {
      const guru = DB.users().find(u => u.id === v.guruId);
      const namaGuru = guru ? guru.nama : 'Guru';
      const label = v.tipe === 'nilai' ? 'Nilai Rapor' : (v.tipe === 'skl' ? 'SKL' : v.tipe);

      $list.append(`
        <div class="activity-item">
          <div class="act-av" style="background:#fde8e8;color:#c1272d">V</div>
          <div class="act-body">
            <p><b>${label}</b></p>
            <small>${esc(v.kelas)} · ${v.mapel || ''} · diajukan ${esc(namaGuru)}</small>
          </div>
          <a class="btn kecil" href="validasi-nilai.html?id=${v.id}" style="margin-left:auto;align-self:center">Validasi</a>
        </div>
      `);
    });
  }

  // ===== 2. FEED =====
  function renderFeed(){
    const $feed = $('#tl-feed');
    if(!$feed.length) return;

    let items = [];

    DB.validasi().forEach(v => {
      const guru = DB.users().find(u => u.id === v.guruId);
      const namaGuru = guru ? guru.nama : 'Guru';
      const tgl = v.tanggalAjukan || v.tanggalValidasi || v.tanggal || new Date().toISOString();

      items.push({
        kategori: 'kelas',
        tanggal: tgl,
        judul: v.tipe === 'nilai'
          ? `Pengajuan Nilai — ${esc(v.kelas)}`
          : `Pengajuan ${String(v.tipe).toUpperCase()} — ${esc(v.kelas)}`,
        deskripsi: `${esc(namaGuru)} mengajukan validasi`,
        av: (namaGuru[0] || 'T').toUpperCase(),
        avBg: 'var(--pri-2)',
        avColor: 'var(--pri)',
        aksi: v.status === 'menunggu'
          ? `<a class="btn kecil o" href="validasi-nilai.html?id=${v.id}">Validasi</a>`
          : `<span class="bd ${v.status === 'disetujui' ? 'ok' : 'no'}">${v.status === 'disetujui' ? 'Disetujui' : 'Ditolak'}</span>`
      });
    });

    DB.berita().forEach(b => {
      items.push({
        kategori: 'berita',
        tanggal: b.tanggal || new Date().toISOString(),
        judul: b.judul || 'Berita',
        deskripsi: `Admin PKBM menerbitkan berita`,
        av: 'A',
        avBg: 'var(--pri-2)',
        avColor: 'var(--pri)',
        aksi: `<a class="btn kecil ghost" href="#" data-berita-id="${b.id}">Baca</a>`
      });
    });

    if(filterAktif !== 'semua'){
      items = items.filter(i => i.kategori === filterAktif);
    }

    items.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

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

  // ===== 3. BERITA PKBM =====
  function renderBeritaList(){
    const $list = $('#tl-berita-list');
    if(!$list.length) return;

    const berita = DB.berita().slice().sort((a, b) =>
      new Date(b.tanggal) - new Date(a.tanggal)
    );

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

  // ===== 4. FILTER CHIP =====
  $(document).on('click', '[data-tl-filter]', function(e){
    e.preventDefault();
    $('[data-tl-filter]').removeClass('aktif');
    $(this).addClass('aktif');
    filterAktif = $(this).data('tl-filter');
    renderFeed();
  });

  // ===== 5. BACA BERITA =====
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

  // ===== INIT =====
  renderPerluValidasi();
  renderFeed();
  renderBeritaList();
});