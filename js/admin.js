/* =========================================================
   admin.js — Logic halaman Admin
   ========================================================= */
$(function(){
  const user = requireLogin('admin');
  if(!user) return;

  if($('#sapa-nama').length){
    $('#sapa-nama').text('Halo, ' + user.nama.split(' ')[0] + '! 👋');
  }

  // Aksi Tombol Hapus
  $(document).on('click', '.btn-hapus', function(e){
    e.preventDefault();
    konfirmasi('Yakin ingin menghapus data ini?', () => {
      // Hapus baris dari tabel secara visual
      $(this).closest('tr').fadeOut(300, function(){ $(this).remove(); });
      toast('Data berhasil dihapus!', 'ok');
    });
  });

  // Aksi Form Tambah Data (Simulasi)
  $('#form-tambah').on('submit', function(e){
    e.preventDefault();
    toast('Data berhasil ditambahkan!', 'ok');
    this.reset();
  });
});