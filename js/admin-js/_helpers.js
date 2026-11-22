/* =========================================================
   admin-js/_helpers.js — Helper khusus halaman admin
   Wajib di-load di semua halaman admin, SEBELUM file halaman.
   ========================================================= */

// ===== OPTIONS KELAS =====
window.getKelasOptions = function(selected){
  const opsi = [
    'Paket B Kelas 7', 'Paket B Kelas 8', 'Paket B Kelas 9',
    'Paket C Kelas 10', 'Paket C Kelas 11', 'Paket C Kelas 12'
  ];
  return opsi.map(k => `<option ${k === selected ? 'selected' : ''}>${k}</option>`).join('');
};

// ===== DETEKSI PAKET DARI KELAS =====
window.getPaketDariKelas = function(kelas){
  if(!kelas) return 'Paket C';
  if(kelas.includes('Paket B')) return 'Paket B';
  if(kelas.includes('Paket C')) return 'Paket C';
  return 'Paket C';
};

// ===== OPTIONS MAPEL BERDASARKAN PAKET =====
window.getMapelOptions = function(paket, selected){
  if(!paket) paket = 'Paket C';
  if(paket.includes('Kelas')) paket = getPaketDariKelas(paket);

  let daftarMapel = [];
  const mapelPaketData = (typeof DB !== 'undefined' && DB.mapelPaket) ? DB.mapelPaket() : {};

  if(mapelPaketData && mapelPaketData[paket]){
    daftarMapel = mapelPaketData[paket];
  }

  if(daftarMapel.length === 0){
    const FALLBACK = {
      'Paket B': [
        'Pendidikan Agama dan Budi Pekerti', 'Pendidikan Pancasila', 'Bahasa Indonesia', 'Matematika',
        'Ilmu Pengetahuan Alam (IPA)', 'Ilmu Pengetahuan Sosial (IPS)', 'Bahasa Inggris', 'PJOK',
        'Informatika', 'Seni dan Prakarya', 'Muatan Lokal'
      ],
      'Paket C': [
        'Pendidikan Agama dan Budi Pekerti', 'Pendidikan Pancasila', 'Bahasa Indonesia', 'Matematika',
        'Bahasa Inggris', 'Sejarah', 'Informatika', 'Seni dan Prakarya', 'Ekonomi', 'PJOK'
      ]
    };
    daftarMapel = FALLBACK[paket] || FALLBACK['Paket C'];
  }

  return daftarMapel.map(m => `<option ${m === selected ? 'selected' : ''}>${m}</option>`).join('');
};

// ===== BARIS PENUGASAN (untuk tambah/edit guru) =====
window.buatBarisPenugasan = function(kelas, mapel){
  const kelasDefault = kelas || 'Paket C Kelas 12';
  const paket = getPaketDariKelas(kelasDefault);
  return `
    <div class="form-row penugasan-row" style="margin-bottom:8px">
      <label>Kelas <select class="p-kelas">${getKelasOptions(kelasDefault)}</select></label>
      <label>Mata Pelajaran <select class="p-mapel">${getMapelOptions(paket, mapel || 'Matematika')}</select></label>
      <button type="button" class="btn kecil merah btn-hapus-penugasan" style="align-self:end;margin-bottom:4px">Hapus</button>
    </div>
  `;
};

// ===== GENERATE PASSWORD 8 KARAKTER =====
window.generatePassword = function(){
  const chars = 'abcdefghijkmnpqrstuvwxyz23456789';
  let pwd = '';
  for(let i = 0; i < 8; i++){
    pwd += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pwd;
};

// ===== FORMAT WAKTU RELATIF =====
window.formatWaktuRelatif = function(isoString){
  if(!isoString) return '-';
  const sekarang = new Date();
  const tanggal = new Date(isoString);
  const selisihMs = sekarang - tanggal;
  const selisihMenit = Math.floor(selisihMs / (1000 * 60));
  const selisihJam = Math.floor(selisihMs / (1000 * 60 * 60));
  const selisihHari = Math.floor(selisihMs / (1000 * 60 * 60 * 24));

  if(selisihMenit < 1) return 'Baru saja';
  if(selisihMenit < 60) return `${selisihMenit} menit lalu`;
  if(selisihJam < 24) return `${selisihJam} jam lalu`;
  if(selisihHari < 7) return `${selisihHari} hari lalu`;
  return tglID(isoString);
};