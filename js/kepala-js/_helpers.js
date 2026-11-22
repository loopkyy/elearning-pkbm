/* =========================================================
   kepala-js/_helpers.js — Helper khusus halaman kepala
   Wajib di-load di semua halaman kepala, SEBELUM file halaman.
   ========================================================= */

// ===== FORMAT TANGGAL RELATIF =====
window.waktuRelatif = function(iso){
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
};

// ===== FORMAT TANGGAL PANJANG =====
window.tglPanjang = function(iso){
  if(!iso) return '-';
  const d = new Date(iso);
  if(isNaN(d)) return '-';
  return d.toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' });
};