/* =========================================================
   guru-js/_helpers.js — Helper khusus halaman guru
   Wajib di-load di semua halaman guru, SEBELUM file halaman.
   ========================================================= */

// ===== ISI DROPDOWN KELAS & MAPEL (berdasarkan user.mengajar) =====
window.isiDropdownMengajar = function(targetKelas, targetMapel){
  const $kelas = $(targetKelas);
  const $mapel = $(targetMapel);
  if(!$kelas.length) return;

  const user = getUser();
  if(!user) return;

  const mengajar = user.mengajar || [];
  const daftarKelas = [...new Set(mengajar.map(m => m.kelas))];

  $kelas.empty().append('<option value="">-- Pilih Kelas --</option>');
  daftarKelas.forEach(k => { $kelas.append(`<option value="${k}">${k}</option>`); });

  $kelas.off('change').on('change', function(){
    const kelasTerpilih = $(this).val();
    const mapelTersedia = mengajar.filter(m => m.kelas === kelasTerpilih).map(m => m.mapel);
    $mapel.empty().append('<option value="">-- Pilih Mapel --</option>');
    mapelTersedia.forEach(m => { $mapel.append(`<option value="${m}">${m}</option>`); });
  });
};

// ===== GENERATE KODE 6 DIGIT =====
window.getKodeAcak = function(){
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let k = '';
  for(let i = 0; i < 6; i++) k += chars.charAt(Math.floor(Math.random() * chars.length));
  return k;
};