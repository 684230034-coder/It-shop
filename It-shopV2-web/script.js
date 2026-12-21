const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const params = new URLSearchParams(location.search);

/* โหมดสว่าง/มืด: ผู้ใช้ควบคุมเองได้ */
const themeBtn = $('.theme');
function setTheme(t) {
  document.documentElement.dataset.theme = t;
  themeBtn.lastElementChild.textContent = t === 'dark' ? 'โหมดสว่าง' : 'โหมดมืด';
}
setTheme(document.documentElement.dataset.theme || 'light');
themeBtn.addEventListener('click', () => {
  const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  setTheme(t);
  try { localStorage.setItem('theme', t); } catch (e) {}
});

/* กรองโน้ตบุ๊กตามการใช้งาน */
const filters = $('.filters');
if (filters) {
  const cards = $$('.card[data-type]');
  const apply = type => {
    if (!$(`[data-filter="${type}"]`, filters)) type = 'all';
    cards.forEach(c => c.hidden = type !== 'all' && c.dataset.type !== type);
    $$('button', filters).forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === type));
    $('.status').textContent = `แสดง ${cards.filter(c => !c.hidden).length} จาก ${cards.length} รุ่น`;
  };
  filters.hidden = false;
  filters.addEventListener('click', e => e.target.dataset.filter && apply(e.target.dataset.filter));
  apply(params.get('type') || 'all');
}

/* ฟอร์มติดต่อ: ตรวจข้อผิดพลาด บอกวิธีแก้ และแจ้งสถานะ */
const form = $('form');
if (form) {
  const fields = $$('input, textarea', form);
  const summary = $('.summary', form), result = $('.result', form), count = $('.count', form);
  const topic = $('#topic'), message = $('#message');

  const prefill = () => {
    if ([...topic.options].some(o => o.value === params.get('topic'))) topic.value = params.get('topic');
    const item = params.get('item');
    if (item) message.value = `สนใจสอบถามเกี่ยวกับ ${item.slice(0, 100)}`;
    count.textContent = `${message.value.length} / 500`;
  };
  const check = f => {
    let msg = '';
    if (!f.value.trim()) msg = `กรุณากรอก${f.id === 'name' ? 'ชื่อ' : f.id === 'email' ? 'อีเมล' : 'ข้อความ'}`;
    else if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim())) msg = 'รูปแบบอีเมลไม่ถูกต้อง ตัวอย่าง: you@example.com';
    $(`#${f.id}-error`).textContent = msg;
    f.setAttribute('aria-invalid', !!msg);
    return !msg;
  };
  fields.forEach(f => {
    f.addEventListener('blur', () => f.value && check(f));
    f.addEventListener('input', () => {
      result.hidden = true;
      if (f.getAttribute('aria-invalid') === 'true') check(f);
      if (!$('[aria-invalid="true"]', form)) summary.hidden = true;
      if (f === message) count.textContent = `${f.value.length} / 500`;
    });
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = fields.filter(f => !check(f));
    summary.hidden = !bad.length;
    result.hidden = true;
    if (bad.length) {
      summary.textContent = `ยังกรอกไม่ครบหรือไม่ถูกต้อง ${bad.length} ช่อง`;
      bad[0].focus();
      return;
    }
    const body = `${message.value}\n\nชื่อ: ${$('#name').value}\nอีเมล: ${$('#email').value}`;
    const href = `mailto:hello@example.com?subject=${encodeURIComponent(topic.value)}&body=${encodeURIComponent(body)}`;
    result.innerHTML = '<p><strong>ข้อมูลครบแล้ว แต่ยังไม่ได้ส่ง</strong><br>กดปุ่มด้านล่างเพื่อส่งผ่านโปรแกรมอีเมลของคุณ</p><a class="btn">เปิดอีเมลเพื่อส่ง</a>';
    $('a', result).href = href;
    result.hidden = false;
    result.focus();
  });
  form.addEventListener('reset', e => {
    if (fields.some(f => f.value) && !confirm('ต้องการล้างข้อมูลที่กรอกทั้งหมดหรือไม่?')) return e.preventDefault();
    fields.forEach(f => { f.removeAttribute('aria-invalid'); $(`#${f.id}-error`).textContent = ''; });
    summary.hidden = result.hidden = true;
    count.textContent = '0 / 500';
  });
  prefill();
}
