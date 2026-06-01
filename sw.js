const CACHE = 'fitbrandon-v1';
const ASSETS = [
  './',
  './index.html',
  './mama.html',
  './manifest.json',
  './assets/css/app.css',
  './assets/js/data.js',
  './assets/js/app.js',
  './assets/icons/icon.svg',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});

// ── ALARMA ───────────────────────────────────────────────────────────────────

let alarmHora = null;
let alarmInterval = null;

self.addEventListener('message', e => {
  if (e.data && e.data.type === 'SET_ALARM') {
    alarmHora = e.data.hora;
    startAlarm();
  }
});

function startAlarm() {
  if (alarmInterval) clearInterval(alarmInterval);
  alarmInterval = setInterval(checkAlarm, 30000);
}

function checkAlarm() {
  if (!alarmHora) return;
  const now = new Date();
  const [h, m] = alarmHora.split(':').map(Number);
  if (now.getHours() === h && now.getMinutes() === m) {
    const dias = ['Domingo','Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
    const tipo = [null,'gym','futbol','gym','gym','gym','gym']; // simplified
    const diaSem = now.getDay();
    const msg = tipo[diaSem] === 'gym' ? '¡Día de gym! 🏋️ No te rajes.' : tipo[diaSem] === 'futbol' ? '¡Día de fútbol! ⚽' : 'Día de descanso 😴';
    self.registration.showNotification('¡Buenos días Brandon! 💪', {
      body: `${dias[diaSem]} — ${msg}`,
      icon: './assets/icons/icon.svg',
      badge: './assets/icons/icon.svg',
      vibrate: [300, 100, 300, 100, 300],
      requireInteraction: true,
      tag: 'alarma-manana',
      actions: [{ action: 'abrir', title: 'Ver plan del día' }],
    });
  }
}

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow('./index.html'));
});
