(function () {
  const URL_ = 'https://script.google.com/macros/s/AKfycbyTY87WuHXMk-TMrHVNOK5YZpjgu1dN-u6_Dm69kssOtPclLa42YEodGU51h5kXPWhF/exec';
  const KEY = 'lamma-feedback-queue';
  let sending = false;

  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const write = q => localStorage.setItem(KEY, JSON.stringify(q));

  // يرسل الرسائل المحفوظة وحدة وحدة، واللي ما توصل تبقى للمرة الجاية
  async function flush() {
    if (sending || !navigator.onLine) return;
    sending = true;
    try {
      let q;
      while ((q = read()).length) {
        await fetch(URL_, { method: 'POST', mode: 'no-cors', body: JSON.stringify(q[0]) });
        write(read().slice(1));
      }
    } catch (e) { /* ما فيه نت */ }
    sending = false;
  }

  const manual = document.currentScript && document.currentScript.hasAttribute('data-manual');
  const style = document.createElement('style');
  style.textContent = `
  #fbOpen{display:block;margin:20px auto;padding:12px 22px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--txt);font:inherit;cursor:pointer}
  #fbBox{width:min(92vw,400px);padding:20px;border-radius:18px;border:1px solid var(--line);background:var(--card);color:var(--txt);direction:rtl}
  #fbBox::backdrop{background:rgba(0,0,0,.65)}
  #fbBox h2{margin:0 0 12px;font-size:1.2rem}
  #fbBox input,#fbBox textarea{width:100%;box-sizing:border-box;margin-bottom:10px;padding:12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--txt);font:inherit;font-size:16px}
  #fbBox button{padding:11px 20px;border-radius:10px;border:0;font:inherit;cursor:pointer;background:var(--soft,#252333);color:var(--txt)}
  #fbBox button[type=submit]{background:var(--accent);color:#fff;margin-inline-end:8px}
  #fbStatus{min-height:1.4em;margin:10px 0 0;color:var(--muted)}`;
  document.head.appendChild(style);

  const open = document.createElement('button');
  open.id = 'fbOpen';
  open.type = 'button';
  open.textContent = '💬 رأيك يهمنا';

  const box = document.createElement('dialog');
  box.id = 'fbBox';
  box.innerHTML = `<h2>وش رأيك في اللعبة؟</h2>
    <form>
      <input name="name" maxlength="50" placeholder="اسمك (اختياري)" aria-label="اسمك">
      <textarea name="message" maxlength="1000" rows="5" required placeholder="اقتراح، مشكلة، نقد..." aria-label="رسالتك"></textarea>
      <button type="submit">إرسال</button><button type="button" id="fbClose">إغلاق</button>
      <p id="fbStatus" role="status"></p>
    </form>`;

  if (!manual) (document.querySelector('main') || document.body).appendChild(open);
  document.body.appendChild(box);
  const form = box.querySelector('form');
  const status = box.querySelector('#fbStatus');

  open.onclick = () => { status.textContent = ''; box.showModal(); };
  window.lammaFeedback = open.onclick;
  box.querySelector('#fbClose').onclick = () => box.close();

  form.onsubmit = async e => {
    e.preventDefault();
    const message = form.elements.message.value.trim();
    if (!message) return;
    try {
      write([...read(), { name: form.elements.name.value.trim(), message }]);
    } catch (err) {
      status.textContent = 'ما قدرنا نحفظ الرسالة، جرّب متصفح ثاني.';
      return;
    }
    form.elements.message.value = '';
    status.textContent = 'جاري الإرسال...';
    await flush();
    status.textContent = read().length ? 'انحفظت، وبترسل أول ما يرجع النت.' : 'تم الإرسال، شكرًا!';
  };

  window.lammaSend = (name, message) => { try { write([...read(), { name, message }]); } catch (e) {} flush(); };
  window.addEventListener('online', flush);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) flush(); });
  flush();
})();
