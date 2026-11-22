/**
 * @file _helpers.js
 * @description Kumpulan fungsi utilitas umum yang dipakai di banyak modul.
 *              Semua fungsi ditulis dalam bahasa Indonesia agar lebih mudah dipahami
 *              oleh tim pengembang lokal.
 * @author  Rizky Riaadha Rismandana
 * @created 2026-11-20
 * @license MIT
 */

/**
 * Format tanggal menjadi string "DD MMM YYYY" dengan nama bulan Bahasa Indonesia.
 * @param {Date|string} date  Objek Date atau string tanggal yang dapat diparse.
 * @returns {string} Tanggal terformat, contoh: "05 Sep 2026".
 */
export function formatTanggal(date) {
  const d = (date instanceof Date) ? date : new Date(date);
  if (isNaN(d)) return '';
  const bulan = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = bulan[d.getMonth()];
  const yy = d.getFullYear();
  return `${dd} ${mm} ${yy}`;
}

/**
 * Buat ID unik berbasis timestamp dan random.
 * Digunakan untuk ID tugas, siswa, dsb.
 * @returns {string} ID unik.
 */
export function generateId() {
  // contoh: k5x9v3p7
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

/**
 * Membuat elemen HTML jQuery dengan tag, kelas dan teks yang diberikan.
 * @param {string} tag      Nama tag HTML (contoh: 'div').
 * @param {string} className Kelas CSS (opsional).
 * @param {string} text      Isi teks (opsional).
 * @returns {jQuery} Elemen jQuery yang siap disisipkan ke DOM.
 */
export function buatElemen(tag, className = '', text = '') {
  const $el = $('<' + tag + '>');
  if (className) $el.addClass(className);
  if (text) $el.text(text);
  return $el;
}

/**
 * Tampilkan pesan error di bawah field form.
 * @param {string} fieldId  ID elemen form (mis: 'group-email').
 * @param {string} msg      Pesan error yang akan ditampilkan.
 */
export function tampilErrorField(fieldId, msg) {
  const $group = $(`#${fieldId}`);
  $group.find('.error-msg').remove();
  $group.append(`<span class="error-msg">${msg}</span>`);
  $group.addClass('invalid');
}

/**
 * Hapus pesan error pada field.
 * @param {string} fieldId ID elemen form.
 */
export function bersihkanErrorField(fieldId) {
  const $group = $(`#${fieldId}`);
  $group.find('.error-msg').remove();
  $group.removeClass('invalid');
}
