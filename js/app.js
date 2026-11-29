// app.js: fungsi umum yang dipakai semua halaman (sesi login, toast, modal, validasi, export)
$(function(){
  if(!$('.sidebar-backdrop').length){
    $('body').append('<div class="sidebar-backdrop"></div>');
  }

  // sidebar versi HP: tombol hamburger buka/tutup, klik area gelap buat nutup
  $(document).on('click', '#btn-hamburger', function(){
    $('.sidebar').toggleClass('open');
    $('.sidebar-backdrop').toggleClass('show', $('.sidebar').hasClass('open'));
  });

  $(document).on('click', '.sidebar-backdrop', function(){
    $('.sidebar').removeClass('open');
    $('.sidebar-backdrop').removeClass('show');
  });

  // notifikasi kecil. type: info, ok, warn, no
  window.toast = function(msg, type){
    type = type || 'info';
    const $t = $('<div class="toast"></div>').addClass('toast-' + type).text(msg).appendTo('body');
    setTimeout(() => $t.addClass('show'), 50);
    setTimeout(() =>{ $t.removeClass('show'); setTimeout(() => $t.remove(), 300); }, 2800);
  };

  // popup konfirmasi buat aksi yang susah dibalikin (hapus dll). onYes jalan kalau user klik Ya
  window.konfirmasi = function(pesan, onYes){
    const $m = $(`
      <div class="modal-overlay">
        <div class="modal-box">
          <h3>Konfirmasi</h3>
          <p>${pesan}</p>
          <div class="modal-actions">
            <button class="btn ghost" data-modal="no">Batal</button>
            <button class="btn merah" data-modal="yes">Ya, Lanjutkan</button>
          </div>
        </div>
      </div>
    `);
    $('body').append($m);
    setTimeout(() => $m.addClass('show'), 30);
    $m.on('click', '[data-modal="yes"]', function(){ $m.remove(); onYes && onYes(); });
    $m.on('click', '[data-modal="no"], .modal-overlay', function(e){
      if(e.target === this || $(e.target).data('modal') === 'no') $m.remove();
    });
  };

  $(document).on('click', '[data-toast-file]', function(){
    toast('Buka file: ' + $(this).attr('data-toast-file'), 'info');
  });

  // sesi login disimpan di localStorage dengan key pkbm_user
  window.getUser = () => LS.get('user', null);
  window.setUser = u => LS.set('user', u);

  window.logout = () => {
    localStorage.removeItem('pkbm_user');
    const inSubfolder = /(\/guru|\/siswa|\/admin|\/kepala)\//.test(window.location.pathname);
    window.location.replace(inSubfolder ? '../index.html' : 'index.html');
  };

  // dipanggil di awal tiap halaman: cek sudah login, akun masih aktif, dan role cocok sama halamannya
  window.requireLogin = function(role){
    const u = getUser();
    if(!u){
      window.location.replace('../index.html');
      return null;
    }
    // dicek ulang ke data users, siapa tau akun dinonaktifkan admin pas user masih login
    const akun = DB.users().find(x => x.id === u.id);
    if(!akun || akun.status === 'nonaktif' || akun.status === 'pending'){
      localStorage.removeItem('pkbm_user');
      window.location.replace('../index.html');
      return null;
    }
    if(role && u.role !== role){
      toast(`Hak akses ditolak! Anda login sebagai ${u.role}, bukan ${role}.`, 'no');
      setTimeout(() => {
        if(u.role === 'admin') window.location.replace('../admin/dashboard.html');
        else if(u.role === 'guru') window.location.replace('../guru/dashboard.html');
        else if(u.role === 'siswa') window.location.replace('../siswa/dashboard.html');
        else if(u.role === 'kepala') window.location.replace('../kepala/dashboard.html');
        else logout();
      }, 1500);
      return null;
    }
    return u;
  };

  window.pasangUser = function(){
    const u = getUser();
    if(!u) return;
    $('.sidebar-user .av').text(u.avatar || u.nama.charAt(0));
    $('.sidebar-user .info b').text(u.nama);
    const labelMap = { siswa:'Siswa', guru:'Guru', admin:'Admin', kepala:'Kepala PKBM' };
    $('.sidebar-user .info small').text(labelMap[u.role] || '');
  };

  $(document).on('click', '[data-logout]', function(e){
    e.preventDefault();
    konfirmasi('Yakin ingin keluar?', () => logout());
  });

  window.tglID = function(iso){
    if(!iso) return '-';
    const monthNames = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    const d = new Date(iso);
    if(isNaN(d)) return iso;
    return `${String(d.getDate()).padStart(2,'0')} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;
  };

  // toISOString pakai UTC, jadi digeser dulu sesuai zona waktu biar tanggalnya ga mundur sehari
  window.tglLokal = function(){
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().split('T')[0];
  };

  window.getWaktuLokal = function(){
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0,16);
  };

  // bobot nilai akhir: tugas 30%, UTS 30%, UAS 40%
  window.nilaiAkhir = (t,u,a) => Math.round((Number(t)*0.3)+(Number(u)*0.3)+(Number(a)*0.4));

  // rekap nilai satu siswa untuk satu mapel: rata-rata tugas, UTS, UAS, lalu digabung lewat nilaiAkhir. yang belum ada nilainya dianggap 0. guruId boleh dikosongin
  window.hitungNilaiSiswa = function(siswaId, kelas, mapel, guruId){
    const rata = arr => arr.length ? Math.round(arr.reduce((a,b) => a + b, 0) / arr.length) : 0;
    const cocok = x => x.kelas === kelas && x.mapel === mapel && (!guruId || x.guruId === guruId);

    const idTugas = DB.tugas().filter(cocok).map(t => t.id);
    const nilaiTugas = DB.jawaban()
      .filter(j => j.siswaId === siswaId && idTugas.includes(j.tugasId) && j.nilai != null)
      .map(j => Number(j.nilai));

    const ujianMapel = DB.ujian().filter(cocok);
    const nilaiUjian = jenis => {
      const ids = ujianMapel.filter(u => u.jenis === jenis).map(u => u.id);
      return DB.jawabanUjian()
        .filter(j => j.siswaId === siswaId && ids.includes(j.ujianId) && j.nilai != null)
        .map(j => Number(j.nilai));
    };

    const tugas = rata(nilaiTugas);
    const uts = rata(nilaiUjian('UTS'));
    const uas = rata(nilaiUjian('UAS'));
    return { tugas, uts, uas, akhir: window.nilaiAkhir(tugas, uts, uas) };
  };

  // validasi form buat admin dan guru. tiap field punya selector, label, dan type (nisn, phone, email, dll). yang salah dikasih class error + pesan di bawahnya
  window.validasiForm = function(fields){
    let valid = true;
    fields.forEach(f => {
      const $el = $(f.selector);
      $el.removeClass('error');
      $el.next('.err-msg').remove();
      const val = ($el.val() || '').trim();
      let err = '';

      if(!val && f.required !== false){
        err = `${f.label} wajib diisi.`;
      } else if(val){
        if(f.type === 'nisn' && !/^\d{10}$/.test(val)) {
          err = `${f.label} harus berupa 10 digit angka (NISN resmi).`;
        } else if(f.type === 'phone' && !/^(08|\+?62)\d{8,11}$|^\d{10,13}$/.test(val)) {
          err = `${f.label} harus nomor telepon valid (10‑13 digit).`;
        } else if(f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          err = `Format ${f.label.toLowerCase()} tidak valid (contoh: nama@domain.com).`;
        } else if(f.type === 'number' && !/^\d+$/.test(val)) {
          err = `${f.label} harus berupa angka bulat.`;
        } else if(f.exact && val.length !== f.exact) {
          err = `${f.label} harus tepat ${f.exact} karakter.`;
        } else if(f.min && val.length < f.min) {
          err = `${f.label} minimal ${f.min} karakter.`;
        } else if(f.max && val.length > f.max) {
          err = `${f.label} maksimal ${f.max} karakter.`;
        } else if(f.regex && !f.regex.test(val)) {
          err = f.regexMsg || `Format ${f.label.toLowerCase()} tidak valid.`;
        }
      }

      if(err){
        valid = false;
        $el.addClass('error');
        $el.after(`<span class="err-msg">${err}</span>`);
      }
    });
    if(!valid) toast('Periksa kembali isian form yang berwarna merah.', 'warn');
    return valid;
  };

  // huruf/angka yang mirip (0, o, 1, l) sengaja ga dipakai biar gampang dibaca
  window.generatePassword = function(){
    const chars = 'abcdefghijkmnpqrstuvwxyz23456789';
    let pwd = '';
    for(let i = 0; i < 8; i++){
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pwd;
  };

  // escape HTML. selalu dipakai kalau nampilin teks dari user (nama, jawaban, komentar) biar ga kena XSS
  window.esc = function(v){
    return String(v == null ? '' : v)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  };

  // nilai dipaksa 0-100 dan dibulatkan. kalau kosong atau bukan angka hasilnya null
  window.clampNilai = function(v){
    if(v === '' || v == null || isNaN(Number(v))) return null;
    return Math.min(100, Math.max(0, Math.round(Number(v))));
  };

  // ada BOM (\uFEFF) di depan biar Excel bisa baca huruf UTF-8 dengan bener
  window.unduhCSV = function(namaFile, rows){
    const csv = rows.map(r => r.map(c => {
      const t = String(c == null ? '' : c).replace(/"/g,'""');
      return /[",\n;]/.test(t) ? `"${t}"` : t;
    }).join(',')).join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], {type:'text/csv;charset=utf-8'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = namaFile;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
  };

  // bikin PDF sederhana secara manual tanpa library, isinya cuma teks (karakter non-ASCII dibuang)
  window.createValidPdfBlob = function(judul, mapel, extraInfo){
    const clean = str => String(str || '').replace(/[^\x20-\x7E]/g,' ');
    const j = clean(judul).slice(0,50);
    const m = clean(mapel).slice(0,45);
    const extra = clean(extraInfo).slice(0,60);
    const stream = `BT\n/F1 18 Tf\n50 720 Td\n(${j}) Tj\n/F1 12 Tf\n0 -30 Td\n(Mata Pelajaran: ${m}) Tj\n0 -22 Td\n(${extra}) Tj\n0 -25 Td\n(Dokumen Resmi E‑Learning PKBM Alimmutamad) Tj\nET`;
    const len = stream.length;
    const pdf = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n5 0 obj\n<< /Length ${len} >>\nstream\n${stream}\nendstream\nendobj\nxref\n0 6\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n0000000227 00000 n \n0000000305 00000 n \ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${430 + len}\n%%EOF`;
    return new Blob([pdf], {type:'application/pdf'});
  };

  window.unduhBlobPDF = function(fileName, blobOrDataUrl, judul, mapel, info){
    let url = '';
    let needRevoke = false;
    if(typeof blobOrDataUrl === 'string' && blobOrDataUrl.startsWith('data:')){
      url = blobOrDataUrl;
    } else if(blobOrDataUrl instanceof Blob){
      url = URL.createObjectURL(blobOrDataUrl);
      needRevoke = true;
    } else {
      const blob = createValidPdfBlob(judul, mapel, info);
      url = URL.createObjectURL(blob);
      needRevoke = true;
    }
    let downloadName = String(fileName || 'dokumen.pdf');
    if(!downloadName.toLowerCase().endsWith('.pdf') && !downloadName.includes('.')) downloadName += '.pdf';
    const a = document.createElement('a');
    a.href = url; a.download = downloadName;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    if(needRevoke) setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // sesi absen yang jam tutupnya lewat ditutup otomatis, siswa yang belum absen dicatat Alpa. dipanggil tiap halaman dibuka karena belum ada server yang ngatur waktu
  window.autoTutupSesiKadaluarsa = function(){
    const sessions = DB.sesiAbsen();
    const now = getWaktuLokal();
    let changed = false;
    let attendance = DB.absensi();
    const users = DB.users();
    sessions.forEach(s => {
      if(s.status !== 'aktif' || !s.jamTutup) return;
      // format YYYY-MM-DDTHH:mm bisa dibandingin langsung sebagai string
      if(now <= `${s.tanggal}T${s.jamTutup}`) return;
      users.filter(u => u.role === 'siswa' && u.kelas === s.kelas && u.status === 'aktif')
        .forEach(u => {
          if(!attendance.find(a => a.sesiId === s.id && a.siswaId === u.id)){
            attendance.unshift({
              id: 'AB' + Date.now() + '-' + u.id,
              sesiId: s.id,
              siswaId: u.id,
              tanggal: s.tanggal,
              mapel: s.mapel,
              status: 'Alpa',
              auto: true
            });
          }
        });
      s.status = 'tutup';
      changed = true;
    });
    if(changed){
      DB.saveAbsensi(attendance);
      DB.saveSesiAbsen(sessions);
    }
  };

  autoTutupSesiKadaluarsa();
  pasangUser();
});
