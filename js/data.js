// data awal buat demo. cuma dipakai kalau localStorage masih kosong
// data.js: data awal (seed) dan semua akses ke localStorage
const SEED = {
  users: [
    // password masih plain text karena ini prototipe tanpa backend. kalau pakai server harus di-hash
    { id:'S001', role:'siswa', email:'siti@siswa.pkbm.sch.id', pass:'siswa123',
      nama:'Siti Aisyah', nisn:'0051234567', kelas:'Paket C Kelas 12', avatar:'S',
      status:'aktif' },
    { id:'S002', role:'siswa', email:'budi@siswa.pkbm.sch.id', pass:'siswa123',
      nama:'Budi Santoso', nisn:'0057654321', kelas:'Paket B Kelas 9', avatar:'B',
      status:'aktif' },
    { id:'S003', role:'siswa', email:'rizki@siswa.pkbm.sch.id', pass:'siswa123',
      nama:'Ahmad Rizki', nisn:'0061112223', kelas:'Paket C Kelas 12', avatar:'R',
      status:'pending' },
    { id:'S004', role:'siswa', email:'dewi@siswa.pkbm.sch.id', pass:'siswa123',
      nama:'Dewi Lestari', nisn:'0062223334', kelas:'Paket C Kelas 12', avatar:'D',
      status:'aktif' },

    { id:'G001', role:'guru', email:'ahmad@pkbm.sch.id', pass:'guru123',
      nama:'Ahmad Fauzi, S.Pd.', avatar:'A',
      mengajar:[
        { kelas:'Paket C Kelas 12', mapel:'Matematika' },
        { kelas:'Paket C Kelas 11', mapel:'Matematika' },
        { kelas:'Paket B Kelas 9',  mapel:'Matematika' }
      ] },
    { id:'G002', role:'guru', email:'nurul@pkbm.sch.id', pass:'guru123',
      nama:'Nurul Huda, S.Pd.I', avatar:'N',
      mengajar:[
        { kelas:'Paket C Kelas 12', mapel:'Pendidikan Agama dan Budi Pekerti' },
        { kelas:'Paket B Kelas 9',  mapel:'Pendidikan Agama dan Budi Pekerti' },
        { kelas:'Paket B Kelas 8',  mapel:'Pendidikan Agama dan Budi Pekerti' }
      ] },

    { id:'A001', role:'admin', email:'admin@pkbm.sch.id', pass:'admin123',
      nama:'Admin PKBM', avatar:'A', hp:'081211112222' },

    { id:'K001', role:'kepala', email:'kepala@pkbm.sch.id', pass:'kepala123',
      nama:'H. Abdul Rahman, M.Pd.', avatar:'K' }
  ],

  tugas: [
    { id:'T001', guruId:'G001', mapel:'Matematika', judul:'Persamaan Linear',
      deadline:'2026-11-10', kelas:'Paket C Kelas 12', tipe:'upload',
      instruksi:'Kerjakan soal di buku tulis, foto, lalu upload.', status:'aktif' }
  ],

  jawaban: [],

  materi: [
    { id:'M001', guruId:'G001', judul:'Persamaan dan Pertidaksamaan Linear Satu Variabel', kelas:'Paket C Kelas 12',
      mapel:'Matematika', tipe:'file', sumber:'modul-persamaan-linear.pdf',
      desc:'Modul lengkap pembahasan konsep persamaan dan pertidaksamaan linear serta contoh soal aplikatif.', tanggal:'2026-11-01' },
    { id:'M002', guruId:'G001', judul:'Video Pembahasan: Trik Cepat Aljabar', kelas:'Paket C Kelas 12',
      mapel:'Matematika', tipe:'link', sumber:'https://www.youtube.com/watch?v=kYv_j9R_u3c',
      desc:'Video tutorial interaktif menyelesaikan soal aljabar dan sistem persamaan linear dua variabel.', tanggal:'2026-11-03' },
    { id:'M003', guruId:'G002', judul:'Etika dan Budi Pekerti dalam Kehidupan Bermasyarakat', kelas:'Paket C Kelas 12',
      mapel:'Pendidikan Agama dan Budi Pekerti', tipe:'file', sumber:'etika-bermasyarakat.pdf',
      desc:'Materi penguatan karakter, toleransi, dan nilai-nilai akhlak mulia dalam kehidupan sehari-hari.', tanggal:'2026-11-04' },
    { id:'M004', guruId:'G001', judul:'Penerapan Aljabar dalam Keuangan Sehari-hari', kelas:'Paket B Kelas 9',
      mapel:'Matematika', tipe:'file', sumber:'aljabar-keuangan.pdf',
      desc:'Modul pengantar literasi keuangan dan perhitungan aritmatika sosial sederhana.', tanggal:'2026-11-02' }
  ],

  materiProgress: [
    { id:'MP001', siswaId:'S001', materiId:'M001', tanggal:'2026-11-03' }
  ],

  diskusiMateri: [
    { id:'DM001', materiId:'M001', userId:'S001', nama:'Siti Aisyah', role:'siswa',
      pesan:'Ustadz, untuk soal latihan nomor 3 cara eliminasi variabelnya apakah harus yang x dulu?', tanggal:'2026-11-03 10:15', likes:['G001'], edited:false },
    { id:'DM002', materiId:'M001', userId:'G001', nama:'Ahmad Fauzi, S.Pd.', role:'guru',
      pesan:'Bisa eliminasi x atau y dulu Siti, pilih yang koefisiennya lebih mudah disamakan.', tanggal:'2026-11-03 10:45', likes:['S001'], edited:false }
  ],

  ujian: [],
  jawabanUjian: [],

  absensi: [
    { id:'AB001', siswaId:'S001', tanggal:'2026-11-05', mapel:'Matematika', status:'Hadir' }
  ],

  absensiGuru: [
    { id:'AG001', guruId:'G001', tanggal:'2026-11-04', status:'hadir' }
  ],

  sesiAbsen: [],

  nilai: [],

  validasi: [
    { id:'V001', tipe:'nilai', guruId:'G001', kelas:'Paket C Kelas 12',
      mapel:'Matematika', semester:'Ganjil 2026/2027', rataRata:84, jumlahSiswa:3,
      status:'menunggu', tanggal:'2026-11-01' }
  ],

  jadwal: [
    { id:'J001', kelas:'Paket C Kelas 12', mapel:'Matematika', guruId:'G001',
      hari:'Senin', jamMulai:'08:00', jamSelesai:'09:30' },
    { id:'J002', kelas:'Paket C Kelas 12', mapel:'Pendidikan Agama dan Budi Pekerti', guruId:'G002',
      hari:'Selasa', jamMulai:'08:00', jamSelesai:'09:30' },
    { id:'J003', kelas:'Paket B Kelas 9', mapel:'Matematika', guruId:'G001',
      hari:'Rabu', jamMulai:'10:00', jamSelesai:'11:30' }
  ],

  // daftar mapel per paket, dipakai buat dropdown mapel dan buat rapor
  mapelPaket: {
    'Paket B': [
      'Pendidikan Agama dan Budi Pekerti',
      'Pendidikan Pancasila',
      'Bahasa Indonesia',
      'Matematika',
      'Ilmu Pengetahuan Alam (IPA)',
      'Ilmu Pengetahuan Sosial (IPS)',
      'Bahasa Inggris',
      'PJOK',
      'Informatika',
      'Seni dan Prakarya',
      'Muatan Lokal'
    ],
    'Paket C': [
      'Pendidikan Agama dan Budi Pekerti',
      'Pendidikan Pancasila',
      'Bahasa Indonesia',
      'Matematika',
      'Bahasa Inggris',
      'Sejarah',
      'Informatika',
      'Seni dan Prakarya',
      'Ekonomi',
      'PJOK'
    ]
  },

  berita: [
    { id:'B001', judul:'UTS semester ganjil', isi:'Dimulai 10 November 2026.', tanggal:'2026-11-01' }
  ],

  logs: []
};

// pembungkus localStorage. semua key dikasih awalan pkbm_ biar ga bentrok sama web lain
const LS = {
  get(k,f){ try{ const r=localStorage.getItem('pkbm_'+k); return r?JSON.parse(r):f; }catch(e){ return f; } },
  set(k,v){ try{ localStorage.setItem('pkbm_'+k, JSON.stringify(v)); }catch(e){} },
  del(k){ localStorage.removeItem('pkbm_'+k); }
};

// isi dari SEED hanya untuk key yang belum ada, jadi data yang sudah diubah ga ketimpa waktu refresh
/* komentar: fungsi initData */
function initData(){
  if(!LS.get('users'))          LS.set('users', SEED.users);
  if(!LS.get('tugas'))          LS.set('tugas', SEED.tugas);
  if(!LS.get('jawaban'))        LS.set('jawaban', SEED.jawaban);
  if(!LS.get('materi'))         LS.set('materi', SEED.materi);
  if(!LS.get('materiProgress')) LS.set('materiProgress', SEED.materiProgress);
  if(!LS.get('diskusiMateri'))  LS.set('diskusiMateri', SEED.diskusiMateri);
  if(!LS.get('ujian'))          LS.set('ujian', SEED.ujian);
  if(!LS.get('jawabanUjian'))   LS.set('jawabanUjian', SEED.jawabanUjian);
  if(!LS.get('absensi'))        LS.set('absensi', SEED.absensi);
  if(!LS.get('absensiGuru'))    LS.set('absensiGuru', SEED.absensiGuru);
  if(!LS.get('sesiAbsen'))      LS.set('sesiAbsen', SEED.sesiAbsen);
  if(!LS.get('nilai'))          LS.set('nilai', SEED.nilai);
  if(!LS.get('validasi'))       LS.set('validasi', SEED.validasi);
  if(!LS.get('jadwal'))         LS.set('jadwal', SEED.jadwal);
  if(!LS.get('mapelPaket'))     LS.set('mapelPaket', SEED.mapelPaket);
  if(!LS.get('berita'))         LS.set('berita', SEED.berita);
  if(!LS.get('logs'))           LS.set('logs', SEED.logs);
}
initData();

// buang sesi absen lama yang formatnya rusak (belum ada jam atau kode per siswa)
(function migrasi(){
  const sesi = LS.get('sesiAbsen', []);
  const bersih = sesi.filter(s => s.jamBuka && s.jamTutup && s.kodeSiswa);
  if(bersih.length !== sesi.length) LS.set('sesiAbsen', bersih);
})();

// semua halaman baca dan simpan data lewat objek ini, bukan langsung ke localStorage. kalau nanti ganti ke backend tinggal ubah di sini
const DB = {
  users:        ()=>LS.get('users',[]),
  tugas:        ()=>LS.get('tugas',[]),
  jawaban:      ()=>LS.get('jawaban',[]),
  materi:         ()=>LS.get('materi',[]),
  materiProgress: ()=>LS.get('materiProgress',[]),
  diskusiMateri:  ()=>LS.get('diskusiMateri',[]),
  ujian:          ()=>LS.get('ujian',[]),
  jawabanUjian: ()=>LS.get('jawabanUjian',[]),
  absensi:      ()=>LS.get('absensi',[]),
  absensiGuru:  ()=>LS.get('absensiGuru',[]),
  sesiAbsen:    ()=>LS.get('sesiAbsen',[]),
  nilai:        ()=>LS.get('nilai',[]),
  validasi:     ()=>LS.get('validasi',[]),
  jadwal:       ()=>LS.get('jadwal',[]),
  mapelPaket:   ()=>LS.get('mapelPaket',{}),
  berita:       ()=>LS.get('berita',[]),
  logs:         ()=>LS.get('logs',[]),
  daftarSemester:   ()=>['Ganjil 2026/2027', 'Genap 2026/2027', 'Ganjil 2025/2026', 'Genap 2025/2026'],
  semesterAktif:    ()=>LS.get('semesterAktif', 'Ganjil 2026/2027'),
  saveSemesterAktif: v=>LS.set('semesterAktif', v),

  saveUsers:        v=>LS.set('users',v),
  saveTugas:        v=>LS.set('tugas',v),
  saveJawaban:      v=>LS.set('jawaban',v),
  saveMateri:         v=>LS.set('materi',v),
  saveMateriProgress: v=>LS.set('materiProgress',v),
  saveDiskusiMateri:  v=>LS.set('diskusiMateri',v),
  saveUjian:          v=>LS.set('ujian',v),
  saveJawabanUjian: v=>LS.set('jawabanUjian',v),
  saveAbsensi:      v=>LS.set('absensi',v),
  saveAbsensiGuru:  v=>LS.set('absensiGuru',v),
  saveSesiAbsen:    v=>LS.set('sesiAbsen',v),
  saveNilai:        v=>LS.set('nilai',v),
  saveValidasi:     v=>LS.set('validasi',v),
  saveJadwal:       v=>LS.set('jadwal',v),
  saveMapelPaket:   v=>LS.set('mapelPaket',v),
  saveBerita:       v=>LS.set('berita',v),
  saveLogs:         v=>LS.set('logs',v),

  // catat siapa ngapain, nanti tampil di halaman log aktivitas admin
  catatLog: function(aksi){
    const u = LS.get('user', null);
    if(!u) return;
    const logs = this.logs();
    logs.unshift({
      id: 'L' + Date.now(),
      tanggal: new Date().toISOString(),
      userId: u.id,
      nama: u.nama,
      role: u.role,
      aksi: aksi,
      ip: '127.0.0.1'
    });
    this.saveLogs(logs);
  },

  backupAll: function(){
    const keys = ['users','tugas','jawaban','materi','materiProgress','diskusiMateri','ujian','jawabanUjian','absensi','absensiGuru','sesiAbsen','nilai','validasi','jadwal','mapelPaket','berita','logs'];
    const data = { _exportTime: new Date().toISOString(), _version: '2.0' };
    keys.forEach(k => { data[k] = LS.get(k, null); });
    return data;
  },

  restoreAll: function(backupObj){
    if(!backupObj || typeof backupObj !== 'object' || !backupObj.users) {
      throw new Error('Format file cadangan tidak valid!');
    }
    const keys = ['users','tugas','jawaban','materi','materiProgress','diskusiMateri','ujian','jawabanUjian','absensi','absensiGuru','sesiAbsen','nilai','validasi','jadwal','mapelPaket','berita','logs'];
    keys.forEach(k => {
      if(backupObj[k] !== undefined){
        LS.set(k, backupObj[k]);
      }
    });
    return true;
  },

  // balikin semua data ke kondisi awal, dipakai tombol reset di dashboard admin
  resetToSeed: function(){
    Object.keys(SEED).forEach(k => {
      LS.set(k, SEED[k]);
    });
    return true;
  }
};
