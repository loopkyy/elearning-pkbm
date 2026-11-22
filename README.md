# eLearning PKBM

![Demo Screenshot](./screenshot.png)

> **eLearning PKBM** adalah aplikasi web sederhana untuk mengelola materi pembelajaran, soal latihan, dan data siswa secara interaktif tanpa menggunakan database atau framework berat. Dibangun dengan **HTML, CSS, dan JavaScript (jQuery)**, cocok untuk tugas akhir kuliah dan demo cepat.

---

## Fitur Utama

- **Halaman Admin**: tambah, edit, hapus data siswa, kelola materi, upload file.
- **Guru**: buat dan kelola soal pilihan ganda, lihat hasil nilai.
- **Siswa**: mengerjakan latihan, melihat nilai, mengunduh materi.
- **Tanpa Backend**: seluruh logika dijalankan di sisi klien, cocok untuk presentasi offline.

---

## Teknologi yang Digunakan

- **HTML5** – struktur halaman.
- **CSS3** – tampilan responsif.
- **JavaScript (ES6) & jQuery** – logika interaktif, manipulasi DOM.
- **Laragon** – paket lokal untuk Apache/Nginx & PHP (jika ingin menambah backend nantinya).

---

## Instalasi & Menjalankan

1. **Clone repository**
   ```bash
   git clone <url-repo-anda>
   cd elearning-pkbm
   ```
2. **Buka secara langsung**
   - Jalankan `index.html` di browser (cukup double‑click).  
   - Atau gunakan server lokal Laragon (klik kanan folder → *Open in Browser*).
3. **Jika pakai server** (opsional) – pastikan folder berada dalam `www` Laragon, lalu akses `http://localhost/Desain_Web_RizkyRiaadhaRismandana-01/elearning-pkbm/`.

> **Catatan:** Karena tidak ada backend, semua data disimpan sementara di memori; refresh halaman akan menghapus data.

---

## Demo Penggunaan

1. Buka halaman utama, pilih **Login** sebagai *Admin*, *Guru*, atau *Siswa*.
2. **Admin** dapat menambah data siswa lewat tabel interaktif.
3. **Guru** dapat membuat soal PG, mengubah tipe soal, dan melihat nilai hasil ujian.
4. **Siswa** dapat mengerjakan latihan, melihat nilai, dan mendownload materi.

---

## Kontribusi

Jika ingin menambah fitur atau memperbaiki bug, ikuti langkah berikut:

1. Fork repository ini.
2. Buat branch baru untuk perubahan Anda:
   ```bash
   git checkout -b nama-fitur-baru
   ```
3. Lakukan perubahan (mis. tambah komentar, perbaiki UI, dsb.).
4. Commit dan push ke fork Anda, lalu buat *Pull Request*.

---

## Lisensi

Proyek ini dilisensikan di bawah **MIT License** – bebas digunakan, dimodifikasi, dan didistribusikan.

---

## Penulis

**Rizky Riaadha Rismandana** – Mahasiswa Teknik Informatika, Universitas Kuningan.

---

*Selamat mencoba! Jika ada pertanyaan, silakan buka *Issues* atau hubungi saya di riaadha.rizky@gmail.com*
