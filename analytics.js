(function () {
  const API_KEY = 'phc_Dn35YKfUuqcTuT8f8cTLdS3cyAHQUWkpY24kcHRdqjuH';
  const HOST = 'https://eu.i.posthog.com'; // لو حسابك أمريكي غيّر eu إلى us
  const Q = 'lamma-stats-queue';

  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  function uuid7() {
    const b = crypto.getRandomValues(new Uint8Array(16));
    let t = Date.now();
    for (let i = 5; i >= 0; i--) { b[i] = t % 256; t = Math.floor(t / 256); }
    b[6] = (b[6] & 15) | 112;
    b[8] = (b[8] & 63) | 128;
    const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
    return h.replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');
  }

  // رقم عشوائي لكل جهاز، بدون أي معلومة شخصية
  let id = get('lamma-device');
  if (!id) set('lamma-device', id = uuid7());

  // الزيارة تنتهي بعد 30 دقيقة بدون نشاط
  function session() {
    let s = get('lamma-session');
    if (!s || Date.now() - s.last > 30 * 60 * 1000) s = { id: uuid7() };
    s.last = Date.now();
    set('lamma-session', s);
    return s.id;
  }

  const page = location.pathname.split('/').pop() || 'index.html';
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  function track(event) {
    const q = get(Q) || [];
    q.push({
      event, uuid: uuid7(), timestamp: new Date().toISOString(),
      properties: {
        distinct_id: id, $session_id: session(), $process_person_profile: false,
        $current_url: location.origin + location.pathname, $host: location.host,
        $pathname: location.pathname, page, installed: installed()
      }
    });
    set(Q, q.slice(-500));
    flush();
  }

  let sending = false;
  async function flush() {
    if (sending || !navigator.onLine) return;
    sending = true;
    try {
      let q;
      while ((q = get(Q) || []).length) {
        const batch = q.slice(0, 30);
        const res = await fetch(HOST + '/batch/', {
          method: 'POST', keepalive: true,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ api_key: API_KEY, batch })
        });
        if (!res.ok) break;
        const sent = new Set(batch.map(e => e.uuid));
        set(Q, (get(Q) || []).filter(e => !sent.has(e.uuid)));
      }
    } catch (e) { /* ما فيه نت، تنرسل بعدين */ }
    sending = false;
  }

  function countInstall() {
    if (get('lamma-installed')) return;
    set('lamma-installed', true);
    track('app_installed');
  }

  track('$pageview');
  if (installed()) countInstall();
  window.addEventListener('appinstalled', countInstall);
  window.addEventListener('online', flush);
  document.addEventListener('visibilitychange', () => track(document.hidden ? '$pageleave' : 'app_resumed'));

  // بداية جولة في أي لعبة من الثلاث
  document.addEventListener('click', e => {
    if (e.target.closest('[onclick="startRound()"], #startBtn, #startButton')) track('game_started');
  }, true);

  if (page === 'index.html') {
    const note = document.createElement('p');
    note.textContent = 'نجمع إحصائيات استخدام بدون أسماء لتحسين اللعبة.';
    note.style.cssText = 'text-align:center;font-size:12px;color:var(--muted);margin:8px';
    (document.querySelector('main') || document.body).appendChild(note);
  }
})();
