const CACHE_NAME = 'lamma-v10';

const FILES_TO_CACHE = [
  './',
  './index.html',
  './game.html',
  './witness.html',
  './who-am-i.html',
  './mafia.html',
  './feedback.js',
  './analytics.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

// ملفات المافيا: إذا نقص ملف ما يتعطل باقي التطبيق
const MAFIA_FILES = [
  './mafia/audio/bomber.mp3',
  './mafia/audio/cards.mp3',
  './mafia/audio/citizens_win.mp3',
  './mafia/audio/detective_sleep.mp3',
  './mafia/audio/detective_wake.mp3',
  './mafia/audio/discuss.mp3',
  './mafia/audio/doctor_sleep.mp3',
  './mafia/audio/doctor_wake.mp3',
  './mafia/audio/joker_win.mp3',
  './mafia/audio/mafia_sleep.mp3',
  './mafia/audio/mafia_wake.mp3',
  './mafia/audio/mafia_win.mp3',
  './mafia/audio/no_dead.mp3',
  './mafia/audio/one_dead.mp3',
  './mafia/audio/silenced.mp3',
  './mafia/audio/silencer_sleep.mp3',
  './mafia/audio/silencer_wake.mp3',
  './mafia/audio/sleep_all.mp3',
  './mafia/audio/sniper_sleep.mp3',
  './mafia/audio/sniper_wake.mp3',
  './mafia/audio/start.mp3',
  './mafia/audio/suicide.mp3',
  './mafia/audio/tie.mp3',
  './mafia/audio/two_dead.mp3',
  './mafia/audio/vote.mp3',
  './mafia/audio/voted_out.mp3',
  './mafia/audio/wake_all.mp3',
  './mafia/cards/bomber.jpg',
  './mafia/cards/citizen.jpg',
  './mafia/cards/detective.jpg',
  './mafia/cards/doctor.jpg',
  './mafia/cards/joker.jpg',
  './mafia/cards/mafia.jpg',
  './mafia/cards/silencer.jpg',
  './mafia/cards/sniper.jpg',
];

// تثبيت النسخة الجديدة
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(FILES_TO_CACHE)
        .then(() => Promise.allSettled(MAFIA_FILES.map(f => cache.add(f)))))
      .then(() => self.skipWaiting())
  );
});

// تفعيل النسخة الجديدة وحذف كاش LAMMA القديم
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith('lamma-') && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// جلب أحدث نسخة من الإنترنت أولًا
self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request, { cache: 'no-store' })
      .then(response => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone();

          caches.open(CACHE_NAME)
            .then(cache => cache.put(request, copy));
        }

        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);

        if (cached) return cached;

        if (request.mode === 'navigate') {
          const home = await caches.match('./index.html');
          if (home) return home;
        }

        return Response.error();
      })
  );
});
