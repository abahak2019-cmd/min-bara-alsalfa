const CACHE_NAME = 'lamma-v18';

const FILES_TO_CACHE = [
  './',
  './index.html',
  './game.html',
  './witness.html',
  './who-am-i.html',
  './mafia.html',
  './qaddha.html',
  './maqloub.html',
  './lamma.js',
  './lamma-logo.png',
  './feedback.js',
  './analytics.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

// ملفات المافيا: إذا نقص ملف ما يتعطل باقي التطبيق
const MAFIA_FILES = [
  './assets/ace.jpg',
  './assets/bdice.png',
  './assets/bronze.png',
  './assets/bunting.png',
  './assets/card-back.jpg',
  './assets/gold.png',
  './assets/impostor.jpg',
  './assets/king.jpg',
  './assets/mafia-bg.jpg',
  './assets/mafia-logo.jpg',
  './assets/mafia.jpg',
  './assets/maqloub.jpg',
  './assets/more-games.jpg',
  './assets/man.jpg',
  './assets/najwa.woff2',
  './assets/pcard.png',
  './assets/qaddha.jpg',
  './assets/pdice.png',
  './assets/popper.png',
  './assets/silver.png',
  './assets/sleep.mp4',
  './assets/thmanyah.otf',
  './assets/wake.mp4',
  './assets/wala-kelma.jpg',
  './assets/wdice.png',
  './assets/whoami.jpg',
  './assets/witness.jpg',
  './assets/woman.jpg',
  './audio/bomber.mp3',
  './audio/cards.mp3',
  './audio/citizens_win.mp3',
  './audio/detective_sleep.mp3',
  './audio/detective_wake.mp3',
  './audio/discuss.mp3',
  './audio/doctor_sleep.mp3',
  './audio/doctor_wake.mp3',
  './audio/joker_win.mp3',
  './audio/mafia_sleep.mp3',
  './audio/mafia_wake.mp3',
  './audio/mafia_win.mp3',
  './audio/no_dead.mp3',
  './audio/one_dead.mp3',
  './audio/silenced.mp3',
  './audio/silencer_sleep.mp3',
  './audio/silencer_wake.mp3',
  './audio/sleep_all.mp3',
  './audio/sniper_sleep.mp3',
  './audio/sniper_wake.mp3',
  './audio/start.mp3',
  './audio/suicide.mp3',
  './audio/tie.mp3',
  './audio/two_dead.mp3',
  './audio/vote.mp3',
  './audio/voted_out.mp3',
  './audio/wake_all.mp3',
  './cards/bomber.jpg',
  './cards/citizen.jpg',
  './cards/detective.jpg',
  './cards/doctor.jpg',
  './cards/joker.jpg',
  './cards/mafia.jpg',
  './cards/silencer.jpg',
  './cards/sniper.jpg',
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
