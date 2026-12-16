/*
 * Zoom and full screen for the live graphs (#coolPlot, #plotBox, #plot).
 * The graphs are SVG (vector), so they stay sharp at any zoom. Display only.
 * Load after the page's own graph script.
 */
(function () {
  'use strict';
  var MIN = 1, MAX = 6;

  var css = document.createElement('style');
  css.textContent =
    '.gv{margin:8px 0;text-align:left}' +
    '.gv-bar{display:flex;gap:6px;justify-content:flex-end;align-items:center;flex-wrap:wrap;margin:6px 0}' +
    '.gv-bar button{padding:6px 12px;min-width:40px;border:1px solid #143f82;border-radius:8px;background:#fff;color:#143f82;font:inherit;cursor:pointer}' +
    '.gv-scroll{overflow:auto;touch-action:pan-x pan-y;text-align:center}' +
    '.gv-zoomed .gv-scroll{max-height:80vh;cursor:grab}' +
    '.gv-zoomed .gv-stage,.gv-full .gv-stage{margin:0 auto}' +
    '.gv-zoomed .gv-stage svg,.gv-full .gv-stage svg{width:100%!important;max-width:none!important;height:auto!important;touch-action:pan-x pan-y!important}' +
    '.gv.gv-full{position:fixed;inset:0;z-index:9999;margin:0;padding:8px;background:#fff;color:#1c2430;display:flex;flex-direction:column;box-sizing:border-box}' +
    '.gv.gv-full .gv-scroll{flex:1;min-height:0;max-height:none}' +
    '.gv.gv-full .curve-modes{flex:none}' +
    '@media print{.gv-bar{display:none}}';
  document.head.appendChild(css);

  function attach(target) {
    var z = 1, full = false, base = 0, pinch = null, drag = null;
    var wrap = document.createElement('div'), bar = document.createElement('div'),
        scroll = document.createElement('div'), stage = document.createElement('div');
    wrap.className = 'gv'; bar.className = 'gv-bar no-print'; scroll.className = 'gv-scroll'; stage.className = 'gv-stage';
    var modes = target.previousElementSibling;
    target.parentNode.insertBefore(wrap, target);
    if (modes && modes.classList.contains('curve-modes')) wrap.appendChild(modes);
    wrap.appendChild(bar); wrap.appendChild(scroll); scroll.appendChild(stage); stage.appendChild(target);

    function button(text, label, fn) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = text; b.setAttribute('aria-label', label); b.title = label;
      b.addEventListener('click', fn);
      bar.appendChild(b);
      return b;
    }
    button('\u2212', 'Zoom out', function () { setZoom(z / 1.3); });
    var pct = button('100%', 'Reset zoom', function () { setZoom(1); });
    button('+', 'Zoom in', function () { setZoom(z * 1.3); });
    var fs = button('\u26F6 Full screen', 'Full screen', function () { setFull(!full); });

    function svg() { return target.tagName.toLowerCase() === 'svg' ? target : target.querySelector('svg'); }

    // remember the size at 100%, so a redraw while zoomed keeps the same layout
    function remember() {
      var s = svg();
      if (!s || z !== 1 || full) return;
      base = s.getBoundingClientRect().width;
      target.dataset.baseW = s.viewBox.baseVal.width;
    }

    function layout() {
      var s = svg(), plain = z === 1 && !full;
      wrap.classList.toggle('gv-zoomed', z > 1);
      pct.textContent = Math.round(z * 100) + '%';
      if (plain || !s) { stage.style.width = ''; if (plain) delete target.dataset.baseW; return; }
      var w = base || scroll.clientWidth;
      if (full) {
        var v = s.viewBox.baseVal;
        w = Math.min(scroll.clientWidth, scroll.clientHeight * v.width / v.height) - 4;
      }
      stage.style.width = (w * z) + 'px';
    }

    // cx, cy: the point (inside the scroll box) that should stay still
    function setZoom(next, cx, cy) {
      if (!svg()) return;
      next = Math.min(MAX, Math.max(MIN, next));
      if (Math.abs(next - 1) < 0.02) next = 1;
      remember();
      if (cx === undefined) { cx = scroll.clientWidth / 2; cy = scroll.clientHeight / 2; }
      var r = stage.getBoundingClientRect(), o = scroll.getBoundingClientRect();
      var fx = (cx - (r.left - o.left)) / r.width, fy = (cy - (r.top - o.top)) / r.height;
      z = next;
      layout();
      r = stage.getBoundingClientRect(); o = scroll.getBoundingClientRect();
      scroll.scrollLeft += (r.left - o.left) + fx * r.width - cx;
      scroll.scrollTop += (r.top - o.top) + fy * r.height - cy;
    }

    function setFull(on) {
      remember();
      full = on; z = 1;
      wrap.classList.toggle('gv-full', on);
      document.body.style.overflow = on ? 'hidden' : '';
      fs.textContent = on ? '\u2715 Exit full screen' : '\u26F6 Full screen';
      layout();
      scroll.scrollLeft = 0; scroll.scrollTop = 0;
    }

    function local(x, y) { var o = scroll.getBoundingClientRect(); return [x - o.left, y - o.top]; }

    scroll.addEventListener('wheel', function (e) {
      if (!full && !e.ctrlKey) return;            // in the page, a plain wheel still scrolls the page
      e.preventDefault();
      var p = local(e.clientX, e.clientY);
      setZoom(z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), p[0], p[1]);
    }, { passive: false });

    function gap(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
    scroll.addEventListener('touchstart', function (e) {
      if (e.touches.length === 2) pinch = { d: gap(e.touches), z: z };
    }, { passive: true });
    scroll.addEventListener('touchmove', function (e) {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      var p = local((e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2);
      setZoom(pinch.z * gap(e.touches) / pinch.d, p[0], p[1]);
    }, { passive: false });
    scroll.addEventListener('touchend', function (e) { if (e.touches.length < 2) pinch = null; });

    // drag with the mouse to move around a zoomed graph
    scroll.addEventListener('mousedown', function (e) {
      if (z === 1 || e.button !== 0) return;
      e.preventDefault();
      drag = { x: e.clientX + scroll.scrollLeft, y: e.clientY + scroll.scrollTop };
    });
    window.addEventListener('mousemove', function (e) {
      if (drag) { scroll.scrollLeft = drag.x - e.clientX; scroll.scrollTop = drag.y - e.clientY; }
    });
    window.addEventListener('mouseup', function () { drag = null; });

    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && full) setFull(false); });
    window.addEventListener('resize', function () { if (full) layout(); });
  }

  Array.prototype.forEach.call(document.querySelectorAll('#coolPlot, #plotBox, #plot'), attach);
})();
