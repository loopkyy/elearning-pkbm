/* =========================================================
   admin-js/absen-guru.js — Logic halaman absen guru (admin)
   ========================================================= */
$(function(){
  if(!$('#tabel-absen-body').length) return;
  const user = requireLogin('admin');
  if(!user) return;

  function renderAbsenGuru(filterDari, filterSampai){
    const $tbody = $('#tabel-absen-body');
    if(!$tbody.length) return;

    const semuaGuru = DB.users().filter(u => u.role === 'guru');
    let dataAbsen = DB.absensiGuru();

    if(filterDari) dataAbsen = dataAbsen.filter(a => a.tanggal >= filterDari);
    if(filterSampai) dataAbsen = dataAbsen.filter(a => a.tanggal <= filterSampai);

    $tbody.empty();
    if($('#total-guru').length) $('#total-guru').text(semuaGuru.length + ' guru');

    if(semuaGuru.length === 0){
      $tbody.append('<tr><td colspan="5" class="col-center mut">Belum ada data guru.</td></tr>');
      return;
    }

    semuaGuru.forEach(g => {
      const absenGuru = dataAbsen.filter(a => a.guruId === g.id);
      const hadir = absenGuru.filter(a => a.status === 'hadir').length;
      const izin = absenGuru.filter(a => a.status === 'izin').length;
      const sakit = absenGuru.filter(a => a.status === 'sakit').length;
      const alpha = absenGuru.filter(a => a.status === 'alpha').length;

      $tbody.append(`<tr>
        <td><strong>${esc(g.nama)}</strong></td>
        <td class="col-center"><span class="bd ok">${hadir}</span></td>
        <td class="col-center"><span class="bd warn">${izin}</span></td>
        <td class="col-center"><span class="bd info">${sakit}</span></td>
        <td class="col-center"><span class="bd no">${alpha}</span></td>
      </tr>`);
    });
  }
  renderAbsenGuru();

  $(document).on('submit', '#form-filter-absen', function(e){
    e.preventDefault();
    const dari = $('#filter-dari').val();
    const sampai = $('#filter-sampai').val();
    if(!dari || !sampai){ toast('Isi tanggal dari & sampai!', 'warn'); return; }
    if(new Date(dari) > new Date(sampai)){ toast('Tanggal "dari" harus lebih awal!', 'warn'); return; }
    renderAbsenGuru(dari, sampai);
    toast(`Filter: ${tglID(dari)} s/d ${tglID(sampai)}`, 'info');
  });
});