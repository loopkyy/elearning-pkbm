/* =========================================================
   admin-js/berita.js — Logic halaman berita admin
   ========================================================= */
$(function(){
  if(!$('#list-berita').length && !$('#form-berita').length) return;
  const user = requireLogin('admin');
  if(!user) return;

  function renderBerita(){
    const $list = $('#list-berita');
    if(!$list.length) return;
    const data = DB.berita();
    $list.empty();
    if(data.length === 0){
      $list.append('<p class="mut" style="font-size:12px">Belum ada berita.</p>');
      return;
    }
    data.forEach(b => {
      $list.append(`
        <div class="activity-item" style="padding:12px; border:1px solid var(--b); border-radius:8px; margin-bottom:10px; display:block">
          <p style="font-size:14px; font-weight:700; color:var(--n); margin-bottom:4px">${esc(b.judul)}</p>
          <p style="font-size:12px; color:var(--t); line-height:1.5">${esc(b.isi)}</p>
          <small style="font-size:11px; color:var(--t2); display:block; margin-top:8px">${tglID(b.tanggal)}</small>
        </div>
      `);
    });
  }
  renderBerita();

  $(document).on('submit', '#form-berita', function(e){
    e.preventDefault();

    const valid = validasiForm([
      { selector:'#berita-judul', label:'Judul Berita', min:5 },
      { selector:'#berita-isi',   label:'Isi Berita',   min:10 }
    ]);
    if(!valid) return;

    const judul = $('#berita-judul').val().trim();
    const isi = $('#berita-isi').val().trim();

    let data = DB.berita();
    data.unshift({ id: 'B' + Date.now(), judul: judul, isi: isi, tanggal: tglLokal() });
    DB.saveBerita(data);
    DB.catatLog(`Terbit berita: ${judul}`);
    toast('Berita berhasil diterbitkan!', 'ok');
    this.reset();
    renderBerita();
  });
});