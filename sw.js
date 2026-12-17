/* Offline support: saves the whole site on the device. Online visits still get the newest files. */
var CACHE = 'ku-physics-v1';
var FILES = [
    "./",
    "favicon.svg",
    "practicals/01-compound-pendulum/data.js",
    "practicals/01-compound-pendulum/graph.js",
    "practicals/01-compound-pendulum/",
    "practicals/01-compound-pendulum/testdata.js",
    "practicals/02-newtons-rings/data.js",
    "practicals/02-newtons-rings/",
    "practicals/02-newtons-rings/testdata.js",
    "practicals/03-youngs-modulus/data.js",
    "practicals/03-youngs-modulus/",
    "practicals/03-youngs-modulus/page.js",
    "practicals/03-youngs-modulus/testdata.js",
    "practicals/04-refractive-index-sugar/",
    "practicals/04-refractive-index-sugar/testdata.js",
    "practicals/05-viscosity-capillary/data.js",
    "practicals/05-viscosity-capillary/graph.js",
    "practicals/05-viscosity-capillary/",
    "practicals/05-viscosity-capillary/testdata.js",
    "practicals/06-diffraction-grating/data.js",
    "practicals/06-diffraction-grating/",
    "practicals/06-diffraction-grating/testdata.js",
    "practicals/07-lees-method/",
    "practicals/07-lees-method/testdata.js",
    "practicals/08-laurent-polarimeter/",
    "practicals/08-laurent-polarimeter/testdata.js",
    "shared/css/styles.css",
    "shared/js/config.js",
    "shared/js/database-share.js",
    "shared/js/extras.js",
    "shared/js/graph.js",
    "shared/js/graphpaper.js",
    "shared/js/graphview.js",
    "shared/js/maths.js",
    "shared/js/smooth.js",
    "shared/js/testtools.js",
    "shared/js/offline.js",
    "shared/js/autosave.js"
];

// drop ?v=... and index.html so every spelling of a page finds the same saved copy
function key(url) {
  var u = new URL(url, self.location.href);
  return u.origin + u.pathname.replace(/index\.html$/, '');
}
// a redirected response cannot answer a page load, so store a plain copy
function clean(r) {
  return r.redirected ? r.blob().then(function (b) { return new Response(b, { status: r.status, headers: r.headers }); }) : Promise.resolve(r);
}
function save(k, r) {
  return clean(r).then(function (c) { return caches.open(CACHE).then(function (s) { return s.put(k, c); }); });
}

self.addEventListener('install', function (e) {
  e.waitUntil(Promise.all(FILES.map(function (f) {
    return fetch(f, { cache: 'reload' }).then(function (r) {
      if (!r.ok) { throw new Error(f + ' ' + r.status); }
      return save(key(f), r);
    });
  })).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});

// network first, saved copy when offline or the network takes over 3 seconds
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) { return; }
  var k = key(req.url);
  var net = fetch(req, req.mode === 'navigate' ? {} : { cache: 'no-cache' }).then(function (r) {
    if (r.ok) { e.waitUntil(save(k, r.clone())); }
    return r;
  });
  e.waitUntil(net.catch(function () {}));
  e.respondWith(caches.match(k).then(function (saved) {
    if (!saved) { return net; }
    var slow = new Promise(function (done) { setTimeout(function () { done(saved); }, 3000); });
    return Promise.race([net.then(function (r) { return r.ok ? r : saved; }, function () { return saved; }), slow]);
  }));
});