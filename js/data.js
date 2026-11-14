/* =========================================================
   data.js — Data dummy (localStorage)
   ========================================================= */

const SEED = {
  users: [
    { id:'S001', role:'siswa', email:'siti@siswa.pkbm.sch.id',  pass:'siswa123',  nama:'Siti Aisyah',       nisn:'0051234567', kelas:'Paket C Kelas 12', avatar:'S' },
    { id:'S002', role:'siswa', email:'budi@siswa.pkbm.sch.id',  pass:'siswa123',  nama:'Budi Santoso',      nisn:'0057654321', kelas:'Paket B Kelas 9',  avatar:'B' },
    { id:'G001', role:'guru',  email:'ahmad@pkbm.sch.id',       pass:'guru123',   nama:'Ahmad Fauzi, S.Pd.', nip:'198801012015', mapel:'Matematika', avatar:'A' },
    { id:'G002', role:'guru',  email:'nurul@pkbm.sch.id',       pass:'guru123',   nama:'Nurul Huda, S.Pd.I', nip:'199002022016', mapel:'PAI',        avatar:'N' },
    { id:'A001', role:'admin', email:'admin@pkbm.sch.id',       pass:'admin123',  nama:'Admin PKBM', avatar:'A' },
    { id:'K001', role:'kepala',email:'kepala@pkbm.sch.id',      pass:'kepala123', nama:'H. Abdul Rahman, M.Pd.', nip:'197505121998031002', avatar:'K' }
  ],

  // DATA BAWAAN TUGAS (Nempel dari awal)
  tugas: [
    { id:'T001', mapel:'Matematika', judul:'Persamaan Linear', deadline:'2026-11-10', status:'belum', nilai:null },
    { id:'T002', mapel:'PKn',        judul:'Esai Pancasila',   deadline:'2026-11-15', status:'belum', nilai:null },
    { id:'T003', mapel:'Matematika', judul:'Bilangan Bulat',   deadline:'2026-11-01', status:'selesai', nilai:85 }
  ],

  // DATA BAWAAN ABSENSI (Biar riwayat ada isinya)
  absensi: [
    { id:'A001', tanggal:'2026-11-05', mapel:'Matematika', status:'Hadir' },
    { id:'A002', tanggal:'2026-11-04', mapel:'PAI', status:'Izin' },
    { id:'A003', tanggal:'2026-11-03', mapel:'IPA', status:'Hadir' }
  ],

  nilai: [
    { id:'N001', siswaId:'S001', kelas:'Paket C Kelas 12', mapel:'Matematika',       semester:'Ganjil 2026/2027', tugas:85, uts:80, uas:88, status:'disetujui' },
    { id:'N002', siswaId:'S001', kelas:'Paket C Kelas 12', mapel:'Bahasa Indonesia', semester:'Ganjil 2026/2027', tugas:88, uts:85, uas:86, status:'disetujui' },
    { id:'N003', siswaId:'S001', kelas:'Paket C Kelas 12', mapel:'PAI',               semester:'Ganjil 2026/2027', tugas:90, uts:92, uas:90, status:'disetujui' }
  ],

  validasi: [
    { id:'V001', tipe:'nilai', tutorId:'G001', kelas:'Paket C Kelas 12', mapel:'Matematika', semester:'Ganjil 2026/2027', jumlahSiswa:25, rataRata:84, status:'menunggu', tanggal:'2026-11-05' },
    { id:'V002', tipe:'skl',   tutorId:'G002', kelas:'Paket B Kelas 9',  mapel:'-',          semester:'2026/2027',        jumlahSiswa:20, rataRata:79, status:'menunggu', tanggal:'2026-11-04' }
  ],

  berita: [
    { id:'B001', judul:'UTS semester ganjil', isi:'Dimulai 10 November 2026.', tanggal:'2026-11-01' },
    { id:'B002', judul:'Pembagian rapor',     isi:'20 Desember 2026.',         tanggal:'2026-11-02' }
  ]
};

const LS = {
  get(k,f){ try{ const r=localStorage.getItem('pkbm_'+k); return r?JSON.parse(r):f; }catch(e){ return f; } },
  set(k,v){ try{ localStorage.setItem('pkbm_'+k, JSON.stringify(v)); }catch(e){} },
  del(k){ localStorage.removeItem('pkbm_'+k); }
};

function initData(){
  if(!LS.get('users')) LS.set('users', SEED.users);
  if(!LS.get('tugas')) LS.set('tugas', SEED.tugas);
  if(!LS.get('absensi')) LS.set('absensi', SEED.absensi);
  if(!LS.get('nilai')) LS.set('nilai', SEED.nilai);
  if(!LS.get('validasi')) LS.set('validasi', SEED.validasi);
  if(!LS.get('berita')) LS.set('berita', SEED.berita);
}
initData();

const DB = {
  users:    ()=>LS.get('users',[]),
  tugas:    ()=>LS.get('tugas',[]),
  absensi:  ()=>LS.get('absensi',[]),
  nilai:    ()=>LS.get('nilai',[]),
  validasi: ()=>LS.get('validasi',[]),
  berita:   ()=>LS.get('berita',[]),
  saveUsers:    v=>LS.set('users',v),
  saveTugas:    v=>LS.set('tugas',v),
  saveAbsensi:  v=>LS.set('absensi',v),
  saveNilai:    v=>LS.set('nilai',v),
  saveValidasi: v=>LS.set('validasi',v),
  saveBerita:   v=>LS.set('berita',v)
};