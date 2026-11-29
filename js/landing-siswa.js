$(function(){
  if(!$('#stat-siswa').length) return;

  const users = DB.users();

  const siswa = users.filter(u => u.role === 'siswa' && u.status === 'aktif').length;
  $('#stat-siswa').text(siswa);

  const absensi = DB.absensi ? DB.absensi() : [];
  const hadir = absensi.filter(a => a.status === 'Hadir').length;
  const persenHadir = absensi.length > 0 ? Math.round((hadir / absensi.length) * 100) : 0;
  $('#stat-kehadiran').text(persenHadir + '%');

  let totalMapel = 0;
  if(DB.mapelPaket){
    const mp = DB.mapelPaket();
    Object.keys(mp).forEach(k => totalMapel += mp[k].length);
  }
  $('#stat-mapel').text(totalMapel || 21);
});
