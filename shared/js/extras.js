/*
 * EXTRAS (shared): runs on the homepage and on every practical page.
 *  1. Vote request banner (top and bottom of the page), text from shared/js/config.js.
 *  2. "Download this page as PDF" bar on the practical pages (under the title and again at the end of the
 *     page), plus a small PDF button that stays on screen. The button opens a full-screen
 *     DOWNLOAD PAGE (an overlay on the same page, so the readings the student typed are not lost):
 *     a compact bar with the Download PDF button, and the rest of the screen is the vote poster.
 *     The Download button then opens the browser's print window, where the student chooses
 *     "Save as PDF" (works offline, nothing is uploaded). If showCampaign is false there is no
 *     overlay and the button goes straight to the print window.
 *  3. A cover page that appears only in the printed / PDF copy: site name, practical title,
 *     date, and the vote request as the first thing on page 1.
 *  4. Two small vote notes in the free gaps left and right of the page on wide desktop screens (1480 px+).
 *  5. Enter / the keyboard "Next" key moves to the next reading box (practical pages).
 *
 * HIDE the vote request everywhere: set showCampaign to false in shared/js/config.js.
 * REMOVE FOR GOOD: delete this file, its <script> tags (and the config.js tag if nothing else
 * needs it) at the end of index.html and each practical's index.html, and the blocks
 * "Campaign banner, download bar and print cover", "Download page" and "Small additions" at the end of
 * shared/css/styles.css.
 */
(function () {
  'use strict';

  var cfg = window.PHYS_CONFIG || {};
  var showCampaign = cfg.showCampaign !== false;
  var c = cfg.campaign || {};
  var NAME = c.name || 'Rajaneesh Acharya';
  var HEADLINE = c.headline || 'Found this useful? Vote ' + NAME + ' in the KUCEC club elections.';
  var TEXT = c.text || ('This helper was built by ' + NAME + ', a Kathmandu University student, to make physics practicals ' +
    'faster and less stressful. He is standing in the KUCEC club elections. If it saved you time in the lab, ' +
    'please give him your vote, so he can keep building free tools like this for everyone.');
  var SHORT = c.short || ('Please vote ' + NAME + ' in the KUCEC club elections, so more tools like this keep coming.');

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function banner(compact) {
    var b = el('aside', 'vote-banner' + (compact ? ' vote-banner-small' : ''));
    b.setAttribute('aria-label', 'Request for votes');
    if (compact) {
      b.appendChild(el('p', '', SHORT));
    } else {
      b.appendChild(el('strong', '', HEADLINE));
      b.appendChild(el('p', '', TEXT));
    }
    return b;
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

    // ---- the download page (overlay) ----
    var overlay = null, keyHandler = null, oldOverflow = '';
    function closeDownloadPage() {
      if (!overlay) return;
      document.body.removeChild(overlay);
      overlay = null;
      document.body.style.overflow = oldOverflow;
      document.removeEventListener('keydown', keyHandler);
    }
    function openDownloadPage() {
      if (overlay) return;
      overlay = el('div', 'dl-page');
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Download and vote request');

      var close = el('button', 'dl-close', '\u2190 Back to the practical');
      close.type = 'button';
      close.addEventListener('click', closeDownloadPage);

      var bar = el('div', 'dl-top');
      var info = el('div', 'dl-top-info');
      info.appendChild(el('div', 'dl-top-title', 'Your PDF is ready'));
      info.appendChild(el('div', 'dl-top-sub', pageTitle));
      var go2 = el('button', 'dl-go', '\u2B07  Download PDF');
      go2.type = 'button';
      go2.addEventListener('click', doPrint);
      var hint = el('div', 'dl-hint', 'In the window that opens, choose \u201CSave as PDF\u201D as the printer. Your readings and every calculation step are included.');
      bar.appendChild(info);
      bar.appendChild(go2);
      bar.appendChild(hint);

      var poster = el('div', 'dl-poster');
      var ticker = el('div', 'dl-ticker');
      var track = el('div', 'dl-ticker-track');
      var unit = '\u2605 VOTE ' + NAME.toUpperCase() + ' \u2605 KUCEC CLUB ELECTIONS ';
      track.textContent = unit + unit + unit + unit + unit + unit;
      ticker.appendChild(track);
      poster.appendChild(ticker);

      var stage = el('div', 'dl-stage');
      stage.appendChild(el('div', 'dl-vote', 'VOTE'));
      stage.appendChild(el('div', 'dl-name', NAME));
      stage.appendChild(el('div', 'dl-club', 'for the KUCEC club elections'));
      stage.appendChild(el('p', 'dl-pitch', TEXT));
      var pts = el('ul', 'dl-points');
      ['Built by a student, for students: theory, tables and every calculation step in one place.',
       'Free to use, works offline, no sign-up.',
       'Your vote helps more tools like this get built.'].forEach(function (t) {
        pts.appendChild(el('li', '', t));
      });
      stage.appendChild(pts);

      var share = el('button', 'dl-share', 'Tell a friend');
      share.type = 'button';
      share.addEventListener('click', function () {
        var msg = SHORT + (location.protocol.indexOf('http') === 0 ? ' ' + location.origin : '');
        if (navigator.share) {
          navigator.share({ title: 'KU Physics Practical Helper', text: msg }).catch(function () {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(msg).then(function () { share.textContent = 'Message copied, paste it to a friend'; });
        }
      });
      stage.appendChild(share);
      poster.appendChild(stage);

      overlay.appendChild(close);
      overlay.appendChild(bar);
      overlay.appendChild(poster);
      oldOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      document.body.appendChild(overlay);
      keyHandler = function (e) { if (e.key === 'Escape') closeDownloadPage(); };
      document.addEventListener('keydown', keyHandler);
      go2.focus();
    }
    function requestDownload() {
      if (showCampaign) openDownloadPage(); else doPrint();
    }

    // 1. top banner
    if (showCampaign) putTop(banner(false));

    // 2. download bar (practical pages only)
    if (!isHome && h1) {
      var dl = el('div', 'dl-bar no-print');
      var btn = el('button', 'btn', 'Download this page as PDF');
      btn.type = 'button';
      btn.addEventListener('click', requestDownload);
      dl.appendChild(btn);
      dl.appendChild(el('span', 'muted', 'Choose "Save as PDF" in the print window. Enter your readings first and they are included, with every calculation step. Works offline.'));
      putTop(dl);
    }

    // 3. cover page, shown only when printing or saving as PDF
    var cover = el('section', 'print-cover');
    cover.appendChild(el('div', 'pc-site', 'KU Physics Practical Helper'));
    cover.appendChild(el('div', 'pc-title', pageTitle));
    cover.appendChild(el('div', 'pc-note', 'Offline copy printed from the website on ' + new Date().toLocaleDateString() + '.'));
    if (showCampaign) {
      cover.appendChild(el('div', 'pc-big', 'VOTE ' + NAME.toUpperCase()));
      var box = el('div', 'pc-vote');
      box.appendChild(el('div', 'pc-vote-head', HEADLINE));
      box.appendChild(el('p', '', TEXT));
      cover.appendChild(box);
    }
    cover.appendChild(el('div', 'pc-foot', 'Made by ' + NAME + ', Kathmandu University.'));
    main.insertBefore(cover, main.firstChild);

    // bottom: on practical pages a second download button, then the compact vote banner,
    // both above the back-to-top button if there is one
    var top = main.querySelector('.to-top');
    function putEnd(node) {
      if (top) main.insertBefore(node, top);
      else main.appendChild(node);
    }
    if (!isHome && h1) {
      var dl2 = el('div', 'dl-bar no-print');
      var btn2 = el('button', 'btn', 'Download this page as PDF');
      btn2.type = 'button';
      btn2.addEventListener('click', requestDownload);
      dl2.appendChild(btn2);
      dl2.appendChild(el('span', 'muted', 'Finished? Save the whole page, with your readings and every step, as a PDF.'));
      putEnd(dl2);

      // small PDF button that stays on screen, above the Top button
      var fab = el('button', 'fab-pdf no-print', '\u2B07 PDF');
      fab.type = 'button';
      fab.setAttribute('aria-label', 'Download this page as PDF');
      fab.addEventListener('click', requestDownload);
      document.body.appendChild(fab);
    }
    if (showCampaign) putEnd(banner(true));

    // 4. small vote notes in the free gaps at the sides (wide desktop screens only, see styles.css)
    if (showCampaign) {
      var left = el('aside', 'side-ad left no-print');
      left.setAttribute('aria-label', 'Request for votes');
      left.appendChild(el('strong', '', 'Vote ' + NAME));
      left.appendChild(el('span', '', 'KUCEC club elections.'));
      var right = el('aside', 'side-ad right no-print');
      right.setAttribute('aria-label', 'Request for votes');
      right.appendChild(el('strong', '', 'Built by a student, for students'));
      right.appendChild(el('span', '', 'Free and offline. Your vote keeps new tools coming.'));
      document.body.appendChild(left);
      document.body.appendChild(right);
    }

    // 5. Enter / "Next" moves to the next reading box; the PDF and Top buttons hide while typing on a phone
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
 * 6. Safety net for numbers: any "1.2e-5" that a page prints as text or hover text is shown as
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
