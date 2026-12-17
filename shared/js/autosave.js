/*
 * Saves entered readings to the database. Each change is queued on the device first,
 * so nothing is lost offline; the queue uploads when the device is online again.
 * Each page visit is one database row, updated as the student edits (save_reading). payload._device groups visits.
 */
(function () {
  'use strict';
  var cfg = window.PHYS_CONFIG || {};
  if (!cfg.supabaseUrl || !cfg.supabaseKey) { return; }
  var api = cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/shared_experiments';
  var QUEUE = 'ku-autosave-queue', DEVICE = 'ku-device';

  function uuid() {
    if (window.crypto && crypto.randomUUID) { return crypto.randomUUID(); }
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }
  function read() { try { return JSON.parse(localStorage.getItem(QUEUE)) || []; } catch (e) { return []; } }
  function write(q) { try { localStorage.setItem(QUEUE, JSON.stringify(q.slice(-40))); } catch (e) {} }
  function device() {
    try {
      var d = localStorage.getItem(DEVICE);
      if (!d) { d = uuid(); localStorage.setItem(DEVICE, d); }
      return d;
    } catch (e) { return 'unknown'; }
  }

  var busy = false;
  function flush() {
    var item = read()[0];
    if (busy || !item || !navigator.onLine) { return; }
    busy = true;
    var headers = { apikey: cfg.supabaseKey, Authorization: 'Bearer ' + cfg.supabaseKey,
      'Content-Type': 'application/json', Prefer: 'return=minimal', 'x-share-token': item.row.share_token };
    fetch(api.replace(/shared_experiments$/, 'rpc/save_reading'), {
      method: 'POST', keepalive: true, headers: headers,
      body: JSON.stringify({ p_session: item.sid, p_slug: item.row.experiment_slug, p_payload: item.row.payload })
    }).then(function (r) {
      // 404: the database has not been updated yet, so save the old way
      return r.status === 404
        ? fetch(api, { method: 'POST', keepalive: true, headers: headers, body: JSON.stringify(item.row) })
        : r;
    }).then(function (r) {
      busy = false;
      // 409: already saved. 400/413: the database will never accept it, so do not block the queue.
      if (r.ok || r.status === 409 || r.status === 400 || r.status === 413) {
        write(read().filter(function (x) { return x.row.share_token !== item.row.share_token; }));
        flush();
      }
    }, function () { busy = false; });
  }
  window.addEventListener('online', flush);
  setInterval(flush, 30000);
  flush();

  var m = location.pathname.match(/\/practicals\/([^\/]+)\//);
  if (!m) { return; }
  var sid = uuid(), last, timer;
  var example = false, cleared = false;   // example readings must never be recorded

  // record only results the page itself rates as good (every verdict on the page)
  function goodResult() {
    var v = document.querySelectorAll('main .verdict');
    return v.length > 0 && [].every.call(v, function (e) { return e.classList.contains('good'); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.example-bar [data-t]') : null;
    if (!b) { return; }
    example = b.getAttribute('data-t') === 'fill';
    if (!example) { cleared = true; }
  }, true);

  function snapshot() {
    var R = window.KUReadings, out = {};
    if (!R) { return out; }
    R.fields().forEach(function (f, i) {
      var box = f.type === 'checkbox' || f.type === 'radio';
      var changed = box ? f.checked !== f.defaultChecked : f.tagName === 'SELECT' ? true : f.value !== f.defaultValue;
      if (changed) { out[R.keyOf(f, i)] = box ? f.checked : f.value; }
    });
    return out;
  }
  function queue() {
    clearTimeout(timer);
    if (last === undefined) { return; }
    var data = snapshot(), text = JSON.stringify(data);
    if (text === last || text === '{}') { return; }
    last = text;
    // drop this visit's unsent copy; it is replaced below only if the new data qualifies
    write(read().filter(function (x) { return x.sid !== sid; }));
    var fromLink = !cleared && document.querySelector('.share-note');
    if (example || fromLink || !goodResult()) { return; }
    data._device = device();
    var h = document.querySelector('main h1');
    var q = read().filter(function (x) { return x.sid !== sid; });
    q.push({ sid: sid, row: { share_token: uuid(), experiment_slug: m[1],
      title: ('[auto] ' + (h ? h.textContent : document.title)).replace(/\s+/g, ' ').slice(0, 200), payload: data } });
    write(q);
    flush();
  }
  function later(e) {
    if (!e.isTrusted) { return; }
    clearTimeout(timer);
    timer = setTimeout(queue, 8000);   // wait until the student pauses typing
  }
  window.addEventListener('load', function () {
    last = JSON.stringify(snapshot());   // what the page opened with is not "entered" data
    ['input', 'change', 'click'].forEach(function (t) { document.addEventListener(t, later, true); });
    var main = document.querySelector('main'), p = document.createElement('p');
    p.className = 'muted no-print';
    p.textContent = 'Readings that give a good result are saved to this site\u2019s database, without your name. Example readings are not saved. Offline entries upload when you are back online.';
    if (main) { main.appendChild(p); }
  });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { queue(); } });
  window.addEventListener('pagehide', queue);
})();