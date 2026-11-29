export function formatTanggal(date) {
  const d = (date instanceof Date) ? date : new Date(date);
  if (isNaN(d)) return '';
  const bulan = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = bulan[d.getMonth()];
  const yy = d.getFullYear();
  return `${dd} ${mm} ${yy}`;
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

export function buatElemen(tag, className = '', text = '') {
  const $el = $('<' + tag + '>');
  if (className) $el.addClass(className);
  if (text) $el.text(text);
  return $el;
}

export function tampilErrorField(fieldId, msg) {
  const $group = $(`#${fieldId}`);
  $group.find('.error-msg').remove();
  $group.append(`<span class="error-msg">${msg}</span>`);
  $group.addClass('invalid');
}

export function bersihkanErrorField(fieldId) {
  const $group = $(`#${fieldId}`);
  $group.find('.error-msg').remove();
  $group.removeClass('invalid');
}
