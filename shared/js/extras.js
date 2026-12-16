/*
 * EXTRAS (shared): runs on the homepage and on every practical page.
 *  1. "Download this page as PDF" bar on the practical pages (under the title and again at the end of the
 *     page), plus a small PDF button that stays on screen. Each opens the browser's print window, where
 *     the student chooses "Save as PDF" (works offline, nothing is uploaded).
 *  2. A cover page that appears only in the printed / PDF copy: site name, practical title and date.
 *  3. Enter / the keyboard "Next" key moves to the next reading box (practical pages).
 */
(function () {
  'use strict';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function go() {
    var main = document.querySelector('main');
    if (!main) return;
    var h1 = main.querySelector('h1');
    var jump = main.querySelector('nav.jump');
    var isHome = !!main.querySelector('.practical-list');
    var anchor = jump || (h1 ? h1.nextElementSibling : null);   // the top boxes go before this element
    var pageTitle = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : document.title;

    function putTop(node) {
      if (anchor) main.insertBefore(node, anchor);
      else if (h1) h1.parentNode.insertBefore(node, h1.nextSibling);
      else main.insertBefore(node, main.firstChild);
    }

    // the browser's print window: the student chooses "Save as PDF"
    function doPrint() {
      var old = document.title;
      document.title = 'KU Physics - ' + pageTitle.replace(/[:\/\\]/g, ' -').slice(0, 90);
      window.print();
      setTimeout(function () { document.title = old; }, 1500);
    }

    // 1. download bar (practical pages only)
    if (!isHome && h1) {
      var dl = el('div', 'dl-bar no-print');
      var btn = el('button', 'btn', 'Download this page as PDF');
      btn.type = 'button';
      btn.addEventListener('click', doPrint);
      dl.appendChild(btn);
      dl.appendChild(el('span', 'muted', 'Choose "Save as PDF" in the print window. Enter your readings first and they are included, with every calculation step. Works offline.'));
      putTop(dl);
    }

    // 2. cover page, shown only when printing or saving as PDF
    var cover = el('section', 'print-cover');
    cover.appendChild(el('div', 'pc-site', 'KU Physics Practical Helper'));
    cover.appendChild(el('div', 'pc-title', pageTitle));
    cover.appendChild(el('div', 'pc-note', 'Offline copy printed from the website on ' + new Date().toLocaleDateString() + '.'));
    main.insertBefore(cover, main.firstChild);

    // bottom: on practical pages a second download button, placed above the back-to-top button if there is one
    var top = main.querySelector('.to-top');
    function putEnd(node) {
      if (top) main.insertBefore(node, top);
      else main.appendChild(node);
    }
    if (!isHome && h1) {
      var dl2 = el('div', 'dl-bar no-print');
      var btn2 = el('button', 'btn', 'Download this page as PDF');
      btn2.type = 'button';
      btn2.addEventListener('click', doPrint);
      dl2.appendChild(btn2);
      dl2.appendChild(el('span', 'muted', 'Finished? Save the whole page, with your readings and every step, as a PDF.'));
      putEnd(dl2);

      // small PDF button that stays on screen, above the Top button
      var fab = el('button', 'fab-pdf no-print', '\u2B07 PDF');
      fab.type = 'button';
      fab.setAttribute('aria-label', 'Download this page as PDF');
      fab.addEventListener('click', doPrint);
      document.body.appendChild(fab);
    }

    // 3. Enter / "Next" moves to the next reading box; the PDF and Top buttons hide while typing on a phone
    var fieldSel = 'input.num, input[type="number"]';
    [].forEach.call(document.querySelectorAll(fieldSel), function (i) { i.setAttribute('enterkeyhint', 'next'); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || e.isComposing) return;
      var t = e.target;
      if (!t || t.tagName !== 'INPUT' || !(t.classList.contains('num') || t.type === 'number')) return;
      var list = [].filter.call(document.querySelectorAll(fieldSel), function (i) {
        return !i.disabled && !i.readOnly && i.offsetParent !== null;
      });
      var idx = list.indexOf(t);
      if (idx < 0) return;
      e.preventDefault();
      var nxt = list[idx + (e.shiftKey ? -1 : 1)];
      if (nxt) { nxt.focus(); try { nxt.select(); } catch (err) { /* some inputs cannot select */ } }
      else t.blur();
    });
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      document.addEventListener('focusin', function (e) {
        if (e.target && e.target.tagName === 'INPUT') document.body.classList.add('typing');
      });
      document.addEventListener('focusout', function () {
        setTimeout(function () {
          var a = document.activeElement;
          if (!(a && a.tagName === 'INPUT')) document.body.classList.remove('typing');
        }, 150);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();

/*
 * 4. Safety net for numbers: any "1.2e-5" that a page prints as text or hover text is shown as
 *    "1.2 × 10⁻⁵" instead. Typed values inside input boxes are never touched.
 */
(function () {
  'use strict';
  if (window.__physSciNet) return;
  window.__physSciNet = true;
  var SUP = { '0': '\u2070', '1': '\u00b9', '2': '\u00b2', '3': '\u00b3', '4': '\u2074', '5': '\u2075',
              '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079', '-': '\u207b' };
  var RE = /(^|[^A-Za-z0-9_.#])(-?\d+(?:\.\d+)?)e([+-]?\d+)(?![A-Za-z0-9_])/g;
  function sup(n) { return String(n).split('').map(function (c) { return SUP[c] || c; }).join(''); }
  function fix(s) {
    if (s.indexOf('e') === -1) return s;
    return s.replace(RE, function (m, pre, mant, ex) { return pre + mant + ' \u00d7 10' + sup(parseInt(ex, 10)); });
  }
  function pass(root) {
    if (!root) return;
    if (root.nodeType === 3) { var v = fix(root.nodeValue); if (v !== root.nodeValue) root.nodeValue = v; return; }
    if (root.nodeType !== 1) return;
    var tag = root.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return;
    var els = [root].concat([].slice.call(root.querySelectorAll('[title]')));
    els.forEach(function (el) {
      var ti = el.getAttribute && el.getAttribute('title');
      if (ti) { var nt = fix(ti); if (nt !== ti) el.setAttribute('title', nt); }
    });
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode && n.parentNode.tagName;
        return (p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var node, list = [];
    while ((node = w.nextNode())) list.push(node);
    list.forEach(function (n) { var v2 = fix(n.nodeValue); if (v2 !== n.nodeValue) n.nodeValue = v2; });
  }
  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    (window.requestAnimationFrame || setTimeout)(function () { queued = false; pass(document.body); });
  }
  function start() {
    pass(document.body);
    if (window.MutationObserver) {
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title'] });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();

/*
 * 5. SHARE LINK (practical pages): "Share link with my readings" copies (or, on a phone, shares) a link that
 *    carries every box the student has filled in. Opening the link fills the same boxes and the page
 *    recalculates, so the graph, steps and result appear exactly as they were. Nothing is uploaded: the
 *    readings live in the part of the link after "#", which the browser never sends to any server.
 *    Only boxes that differ from the page's own starting values are stored, so links stay short.
 */
(function () {
  'use strict';
  var PARAM = 'share=';

  // every box the student can change, in page order
  function fields() {
    var main = document.querySelector('main');
    if (!main) return [];
    return [].filter.call(main.querySelectorAll('input, select, textarea'), function (f) {
      var t = (f.type || '').toLowerCase();
      return !(t === 'button' || t === 'submit' || t === 'reset' || t === 'file' || t === 'image' || t === 'hidden') &&
        !f.disabled && !f.readOnly;
    });
  }
  // boxes with an id are stored by id; the table boxes without one by their position on the page
  function keyOf(f, i) { return f.id ? f.id : '#' + i; }
  function selectDefault(f) {
    var o = [].filter.call(f.options, function (x) { return x.defaultSelected; })[0] || f.options[0];
    return o ? o.value : '';
  }

  function collect() {
    var out = {}, n = 0;
    fields().forEach(function (f, i) {
      var t = (f.type || '').toLowerCase();
      if (t === 'checkbox' || t === 'radio') {
        if (f.checked !== f.defaultChecked) { out[keyOf(f, i)] = f.checked; n++; }
      } else if (f.tagName === 'SELECT') {
        if (f.value !== selectDefault(f)) { out[keyOf(f, i)] = f.value; n++; }
      } else if (f.value !== f.defaultValue) {
        out[keyOf(f, i)] = f.value; n++;
      }
    });
    return { data: out, count: n };
  }

  function enc(o) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function dec(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    return JSON.parse(decodeURIComponent(escape(atob(s))));
  }

  function fire(f) {
    f.dispatchEvent(new Event('input', { bubbles: true }));
    f.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // fill the boxes from a shared link; returns how many boxes were filled
  function restore() {
    var h = location.hash.replace(/^#/, '');
    if (h.indexOf(PARAM) !== 0) return 0;
    var data;
    try { data = dec(h.slice(PARAM.length)); } catch (e) { return 0; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return 0;
    var applied = 0;
    fields().forEach(function (f, i) {
      var k = keyOf(f, i);
      if (!Object.prototype.hasOwnProperty.call(data, k)) return;
      var v = data[k], t = (f.type || '').toLowerCase();
      if (t === 'checkbox' || t === 'radio') {
        if (typeof v !== 'boolean') return;
        f.checked = v;
      } else if (f.tagName === 'SELECT') {
        if (!([].some.call(f.options, function (o) { return o.value === String(v); }))) return;
        f.value = String(v);
      } else {
        if (typeof v !== 'string' && typeof v !== 'number') return;
        f.value = String(v).slice(0, 200);   // only ever put into a box as text, never as HTML
      }
      fire(f);
      applied++;
    });
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* keep the hash */ }
    return applied;
  }

  function addStyle() {
    if (document.getElementById('share-style')) return;
    var s = document.createElement('style');
    s.id = 'share-style';
    s.textContent =
      '.share-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);max-width:92vw;padding:10px 16px;' +
        'background:#143f82;color:#fff;border-radius:10px;font-size:.95rem;box-shadow:0 4px 18px rgba(0,0,0,.25);z-index:9999}' +
      '.share-note{margin:10px 0;padding:10px 14px;background:#fdf6e3;border:1px solid #e0c36a;border-left:5px solid #c98a00;' +
        'border-radius:10px;font-size:.95rem}' +
      '.share-fab{position:fixed;top:calc(12px + env(safe-area-inset-top,0px));right:12px;z-index:50;width:56px;height:56px;padding:0;border:2px solid #fff;border-radius:50%;' +
        'display:flex;align-items:center;justify-content:center;background:#143f82;color:#fff;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.3);transition:transform .15s,background .15s}' +
      '.share-fab svg{width:30px;height:30px}' +
      '.share-fab:hover{background:#1d56ad;transform:scale(1.08)}' +
      '.share-fab:focus-visible{outline:3px solid #f0b429;outline-offset:2px}' +
      '@media print{.share-fab{display:none!important}}';
    document.head.appendChild(s);
  }
  var toastTimer;
  function toast(msg) {
    addStyle();
    var t = document.querySelector('.share-toast');
    if (!t) { t = document.createElement('div'); t.className = 'share-toast no-print'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.style.display = 'none'; }, 5000);
  }

  function share(title) {
    var c = collect();
    var url = location.href.split('#')[0] + '#' + PARAM + enc(c.data);
    var note = c.count
      ? 'Link copied. Anyone who opens it sees your readings and the same graph.'
      : 'Link copied. Nothing is entered yet, so it opens the empty page.';
    function copy() {
      function fallback() { window.prompt('Copy this link and send it:', url); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { toast(note); }, fallback);
      } else { fallback(); }
    }
    var phone = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (phone && navigator.share) {
      navigator.share({ title: title, text: 'My readings on KU Physics Practical Helper', url: url })
        .catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
    } else { copy(); }
  }

  function go() {
    var main = document.querySelector('main');
    if (!main || main.querySelector('.practical-list')) return;   // practical pages only, not the homepage
    var h1 = main.querySelector('h1');
    var title = h1 ? h1.textContent.replace(/\s+/g, ' ').trim() : document.title;
    // one share button fixed on screen, so it stays visible however far the student scrolls
    addStyle();
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'share-fab no-print';
    fab.title = 'Copy a link that opens this page with all your readings filled in';
    fab.setAttribute('aria-label', 'Share link with my readings');
    fab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4"/></svg>';
    fab.addEventListener('click', function () { share(title); });
    document.body.appendChild(fab);
    // opened from a shared link: fill the boxes and say so
    var n = restore();
    if (n) {
      addStyle();
      var box = document.createElement('div');
      box.className = 'share-note no-print';
      box.textContent = 'You opened a shared link, so the readings below were filled in for you (' + n + ' boxes). You can change any of them. Your changes stay on your device unless you share a new link.';
      var bar0 = main.querySelector('.dl-bar');
      if (bar0 && bar0.parentNode) bar0.parentNode.insertBefore(box, bar0.nextSibling);
      else if (h1) h1.parentNode.insertBefore(box, h1.nextSibling);
      else main.insertBefore(box, main.firstChild);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go);
  else go();
})();
