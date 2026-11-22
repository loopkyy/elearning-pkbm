/* =========================================================
   admin-js/log-aktivitas.js — Logic halaman log aktivitas
   ========================================================= */
$(function(){
  if(!$('#tabel-log').length) return;
  const user = requireLogin('admin');
  if(!user) return;

  function renderLog(){
    const $tbody = $('#tabel-log');
    if(!$tbody.length) return;

    const logs = DB.logs();
    $tbody.empty();

    if(logs.length === 0){
      $tbody.append('<tr><td colspan="5" class="col-center mut">Belum ada aktivitas.</td></tr>');
      return;
    }

    logs.sort((a,b) => new Date(b.tanggal) - new Date(a.tanggal));

    logs.forEach(l => {
      const roleBadge = {
        admin: 'bd warn', guru: 'bd info', siswa: 'bd ok', kepala: 'bd netral'
      }[l.role] || 'bd netral';

      const d = new Date(l.tanggal);
      const bln = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
      const waktu = `${String(d.getDate()).padStart(2,'0')} ${bln[d.getMonth()]} ${String(d.getHours()).padStart(2,'0')}.${String(d.getMinutes()).padStart(2,'0')}`;

      $tbody.append(`
        <tr>
          <td>${waktu}</td>
          <td><strong>${esc(l.nama)}</strong></td>
          <td><span class="${roleBadge}">${l.role.charAt(0).toUpperCase() + l.role.slice(1)}</span></td>
          <td>${esc(l.aksi)}</td>
          <td class="mut">${l.ip}</td>
        </tr>
      `);
    });
  }
  renderLog();
});