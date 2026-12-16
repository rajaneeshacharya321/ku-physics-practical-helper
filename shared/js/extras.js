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
