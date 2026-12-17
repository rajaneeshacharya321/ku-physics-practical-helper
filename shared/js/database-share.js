/*
 * Database-backed share links for KU Physics Practical Helper.
 * Each share is an immutable snapshot identified by an unguessable UUID token.
 * Public access is limited by RLS to requests carrying that exact token.
 */
(function () {
  'use strict';
  if (window.__kuDatabaseShareLoaded) return;
  window.__kuDatabaseShareLoaded = true;

  var cfg = window.PHYS_CONFIG || {};
  if (!cfg.supabaseUrl || !cfg.supabaseKey) return;
  var api = cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/shared_experiments';

  function fields() {
    var R = window.KUReadings;
    return R && R.fields ? R.fields() : [];
  }
  function keyOf(f, i) {
    var R = window.KUReadings;
    return R && R.keyOf ? R.keyOf(f, i) : (f.id || '#' + i);
  }
  function collect() {
    var out = {}, count = 0;
    fields().forEach(function (f, i) {
      var t = (f.type || '').toLowerCase(), k = keyOf(f, i);
      if (t === 'checkbox' || t === 'radio') {
        if (f.checked !== f.defaultChecked) { out[k] = f.checked; count++; }
      } else if (f.tagName === 'SELECT') {
        var d = [].filter.call(f.options, function (o) { return o.defaultSelected; })[0] || f.options[0];
        if (f.value !== (d ? d.value : '')) { out[k] = f.value; count++; }
      } else if (f.value !== f.defaultValue) {
        out[k] = f.value; count++;
      }
    });
    return { data: out, count: count };
  }
  function encode(o) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(o))))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function token() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 3 | 8)).toString(16);
    });
  }
  function slug() {
    var m = location.pathname.match(/\/practicals\/([^\/]+)\//);
    return m ? m[1] : '';
  }
  function title() {
    var h = document.querySelector('main h1');
    return (h ? h.textContent : document.title).replace(/\s+/g, ' ').trim().slice(0, 200);
  }
  function headers(t) {
    return {
      'apikey': cfg.supabaseKey,
      'Authorization': 'Bearer ' + cfg.supabaseKey,
      'Content-Type': 'application/json',
      'x-share-token': t
    };
  }
  function toast(message) {
    var el = document.querySelector('.share-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'share-toast no-print';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.style.display = 'block';
    clearTimeout(window.__kuDbToastTimer);
    window.__kuDbToastTimer = setTimeout(function () { el.style.display = 'none'; }, 6500);
  }
  function copyOrShare(url, pageTitle, message) {
    var phone = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (phone && navigator.share) {
      navigator.share({ title: pageTitle, text: 'My readings on KU Physics Practical Helper', url: url })
        .catch(function (e) {
          if (e && e.name === 'AbortError') return;
          copy();
        });
    } else copy();
    function copy() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { toast(message); }, fallback);
      } else fallback();
    }
    function fallback() {
      window.prompt('Copy this share link:', url);
      toast(message);
    }
  }
  function saveAndShare() {
    var page = slug();
    if (!page) return;
    var data = collect(), shareToken = token(), pageTitle = title();
    toast('Saving your readings to Supabase…');
    fetch(api, {
      method: 'POST',
      headers: Object.assign(headers(shareToken), { 'Prefer': 'return=minimal' }),
      body: JSON.stringify({
        share_token: shareToken,
        experiment_slug: page,
        title: pageTitle,
        payload: data.data
      })
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (body) {
        throw new Error('Supabase returned ' + r.status + (body ? ': ' + body.slice(0, 180) : ''));
      });
      var url = location.href.split('#')[0] + '#db=' + shareToken;
      copyOrShare(url, pageTitle, 'Saved to Supabase. Your permanent share link is ready.');
    }).catch(function (err) {
      var fallbackUrl = location.href.split('#')[0] + '#share=' + encode(data.data);
      copyOrShare(fallbackUrl, pageTitle, 'Database save failed; copied a compatible link with readings embedded. ' + (err.message || ''));
    });
  }
  function showNote(count) {
    var main = document.querySelector('main'), box = document.createElement('div');
    box.className = 'share-note no-print';
    box.textContent = 'Shared experiment loaded from Supabase (' + count + ' fields restored). Calculations and graphs have been recalculated. You can edit the readings and create a new share link.';
    var bar = main.querySelector('.dl-bar');
    if (bar && bar.parentNode) bar.parentNode.insertBefore(box, bar.nextSibling);
    else main.insertBefore(box, main.querySelector('h1') ? main.querySelector('h1').nextSibling : main.firstChild);
  }
  function loadShare() {
    var hash = location.hash.replace(/^#/, '');
    if (hash.indexOf('db=') !== 0) return;
    var shareToken = hash.slice(3);
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(shareToken)) {
      toast('This database share link is malformed.');
      return;
    }
    toast('Loading your saved experiment…');
    var query = '?select=experiment_slug,payload&share_token=eq.' + encodeURIComponent(shareToken) + '&limit=1';
    fetch(api + query, { method: 'GET', headers: headers(shareToken) })
      .then(function (r) {
        if (!r.ok) return r.text().then(function (body) { throw new Error('Supabase returned ' + r.status + (body ? ': ' + body.slice(0, 160) : '')); });
        return r.json();
      })
      .then(function (rows) {
        if (!Array.isArray(rows) || !rows.length) throw new Error('No experiment was found for this share link.');
        if (rows[0].experiment_slug !== slug()) throw new Error('This link belongs to a different practical.');
        if (!rows[0].payload || typeof rows[0].payload !== 'object' || Array.isArray(rows[0].payload)) throw new Error('Saved experiment data is invalid.');
        var R = window.KUReadings, applied = R && R.apply ? R.apply(rows[0].payload) : 0;
        showNote(applied);
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
        toast('Experiment loaded successfully.');
      })
      .catch(function (err) {
        toast('Could not load experiment: ' + (err.message || 'Unknown error'));
      });
  }

  // Intercept the existing share button without changing the import button or legacy link support.
  document.addEventListener('click', function (event) {
    var button = event.target && event.target.closest ? event.target.closest('.share-fab') : null;
    if (!button || button.classList.contains('imp-fab')) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    saveAndShare();
  }, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadShare);
  } else {
    loadShare();
  }
})();