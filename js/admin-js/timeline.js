/* =========================================================
   admin-js/timeline.js — Logic halaman timeline admin
   ========================================================= */
$(function(){
  if(!$('#aktivitas-siswa').length) return;
  const user = requireLogin('admin');
  if(!user) return;

  function renderAktivitasSiswa(){
    const $list = $('#aktivitas-siswa');
    if(!$list.length) return;

    const logsSiswa = DB.logs()
      .filter(l => l.role === 'siswa')
      .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
      .slice(0, 5);

    $list.empty();

    if($('#cnt-aktivitas-siswa').length){
      $('#cnt-aktivitas-siswa').text(logsSiswa.length);
    }

    if(logsSiswa.length === 0){
      $list.append('<p class="mut" style="font-size:12px;padding:12px">Belum ada aktivitas siswa.</p>');
      return;
    }

    logsSiswa.forEach(l => {
      const inisial = l.nama.split(' ').map(w => w[0]).slice(0,2).join('').toUpperCase();
      const waktuRelatif = formatWaktuRelatif(l.tanggal);

      $list.append(`
        <div class="activity-item">
          <div class="act-av" style="background:var(--pri-2);color:var(--pri)">${inisial}</div>
          <div class="act-body">
            <p><b>${esc(l.nama)}</b> ${esc(l.aksi)}</p>
            <small>${waktuRelatif}</small>
          </div>
        </div>
      `);
    });
  }
  renderAktivitasSiswa();
});