/* =========================================================
   app.js — Fungsi umum (tanpa dark mode)
   Butuh: jQuery + data.js
   ========================================================= */

$(function(){

  /* ---------- Sidebar Toggle (mobile) ---------- */
  $(document).on('click', '#btn-hamburger', function(){
    $('.sidebar').toggleClass('open');
  });
  $(document).on('click', '.sidebar-backdrop', function(){
    $('.sidebar').removeClass('open');
  });

  /* ---------- Toast ---------- */
  window.toast = function(msg, type){
    type = type || 'info';
    const $t = $('<div class="toast"></div>')
      .addClass('toast-' + type)
      .text(msg)
      .appendTo('body');
    setTimeout(()=> $t.addClass('show'), 50);
    setTimeout(()=>{ $t.removeClass('show'); setTimeout(()=> $t.remove(), 300); }, 2800);
  };

  /* ---------- Modal Konfirmasi ---------- */
  window.konfirmasi = function(pesan, onYes, onNo){
    const $m = $(`
      <div class="modal-overlay">
        <div class="modal-box">
          <h3>Konfirmasi</h3>
          <p></p>
          <div class="modal-actions">
            <button class="btn ghost" data-modal="no">Batal</button>
            <button class="btn merah" data-modal="yes">Ya, Lanjutkan</button>
          </div>
        </div>
      </div>
    `);
    $m.find('p').text(pesan);
    $('body').append($m);
    setTimeout(()=> $m.addClass('show'), 30);

    $m.on('click', '[data-modal="yes"]', function(){ tutup(); onYes && onYes(); });
    $m.on('click', '[data-modal="no"], .modal-overlay', function(e){
      if(e.target === this || $(e.target).data('modal') === 'no'){
        tutup(); onNo && onNo();
      }
    });
    function tutup(){
      $m.removeClass('show');
      setTimeout(()=> $m.remove(), 200);
    }
  };

  /* ---------- Sesi ---------- */
  window.getUser = ()=> LS.get('user', null);
  window.setUser = u=> LS.set('user', u);
  window.logout = ()=>{
    LS.del('user');
    window.location.href = '../index.html';
  };
  window.requireLogin = function(role){
    const u = getUser();
    if(!u){ window.location.href = '../index.html'; return null; }
    if(role && u.role !== role){
      toast('Akses ditolak: peran tidak cocok', 'no');
      setTimeout(()=> logout(), 1200);
      return null;
    }
    return u;
  };

  /* ---------- Pasang user ke sidebar ---------- */
  window.pasangUser = function(){
    const u = getUser();
    if(!u) return;
    $('.sidebar-user .av').text(u.avatar || u.nama.charAt(0));
    $('.sidebar-user .info b').text(u.nama);
    const label = { siswa:'Siswa', guru:'Tutor', admin:'Admin', kepala:'Kepala PKBM' }[u.role] || '';
    $('.sidebar-user .info small').text(label);
  };

  /* ---------- Logout dengan konfirmasi ---------- */
  $(document).on('click', '[data-logout]', function(e){
    e.preventDefault();
    konfirmasi('Yakin ingin keluar?', ()=> logout());
  });

  /* ---------- Filter tabel ---------- */
  $(document).on('input', 'input[data-filter]', function(){
    const q = $(this).val().toLowerCase();
    const $t = $($(this).data('filter'));
    $t.find('tbody tr').each(function(){
      const txt = $(this).text().toLowerCase();
      $(this).toggle(txt.indexOf(q) > -1);
    });
  });

  /* ---------- Form validation ---------- */
  $(document).on('submit', 'form.form-validasi', function(e){
    let ok = true;
    $(this).find('[required]').each(function(){
      if(!$(this).val().trim()){
        $(this).addClass('error'); ok = false;
      } else {
        $(this).removeClass('error');
      }
    });
    $(this).find('input[type="email"]').each(function(){
      const v = $(this).val();
      if(v && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){
        $(this).addClass('error'); ok = false;
      }
    });
    if(!ok){
      e.preventDefault();
      toast('Lengkapi data dengan benar', 'warn');
    }
  });

  /* ---------- Helper tanggal ---------- */
  window.tglID = function(iso){
    if(!iso) return '-';
    const b=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
    const d=new Date(iso); if(isNaN(d)) return iso;
    return `${String(d.getDate()).padStart(2,'0')} ${b[d.getMonth()]} ${d.getFullYear()}`;
  };

  /* ---------- Hitung nilai akhir ---------- */
  window.nilaiAkhir = (t,u,a)=> Math.round((Number(t)*.3)+(Number(u)*.3)+(Number(a)*.4));

  /* ---------- Auto pasang user ke sidebar ---------- */
  pasangUser();

});