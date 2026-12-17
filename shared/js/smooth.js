/*
 * Curve smoothing for the live graphs of practicals 1, 4 and 7 (window.CurveSmooth).
 * Display only: it takes screen points and returns an SVG path. Readings, plotted points and results are never touched.
 *   off    - straight lines between the points
 *   smooth - penalised trend fit; optional monotone constraint for cooling curves
 *   the plotted dots remain the original readings
 * Add the buttons with CurveSmooth.controls(elementBeforeWhichToInsert, redrawFunction).
 */
(function () {
  'use strict';
  var KEY = 'kuph-graph-view', MODES = [['data', 'Data graph'], ['smooth', 'Smooth graph']];
  var MAX_PX = 3, mode = 'data';   // default tolerance for non-cooling graphs
  try { var saved = localStorage.getItem(KEY); if (/^(data|smooth)$/.test(saved)) mode = saved; } catch (e) {}

  function solve(A, b) {
    var n = b.length, i, j, k;
    for (k = 0; k < n; k++) {
      var m = k;
      for (i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[m][k])) m = i;
      var t = A[k]; A[k] = A[m]; A[m] = t; t = b[k]; b[k] = b[m]; b[m] = t;
      for (i = k + 1; i < n; i++) {
        var f = A[i][k] / A[k][k];
        for (j = k; j < n; j++) A[i][j] -= f * A[k][j];
        b[i] -= f * b[k];
      }
    }
    var z = new Array(n);
    for (i = n - 1; i >= 0; i--) {
      var s = b[i];
      for (j = i + 1; j < n; j++) s -= A[i][j] * z[j];
      z[i] = s / A[i][i];
    }
    return z;
  }

  function penalised(x, y, lam) {
    var n = x.length, span = x[n - 1] - x[0], A = [], i, a, c;
    for (i = 0; i < n; i++) { A.push(new Array(n).fill(0)); A[i][i] = 1; }
    for (i = 1; i < n - 1; i++) {
      var h0 = (x[i] - x[i - 1]) / span, h1 = (x[i + 1] - x[i]) / span;
      var d = [2 / (h0 * (h0 + h1)), -2 / (h0 * h1), 2 / (h1 * (h0 + h1))], w = lam * (h0 + h1) / 2;
      for (a = 0; a < 3; a++) for (c = 0; c < 3; c++) A[i - 1 + a][i - 1 + c] += w * d[a] * d[c];
    }
    return solve(A, y.slice());
  }

  function auto(x, y, tolerance) {
    if (x.length < 4) return y;
    var lo = -12, hi = 0, best = y, k;
    for (k = 0; k < 30; k++) {
      var mid = (lo + hi) / 2, z = penalised(x, y, Math.pow(10, mid));
      var dev = Math.max.apply(null, z.map(function (v, i) { return Math.abs(v - y[i]); }));
      if (dev <= (tolerance || MAX_PX)) { best = z; lo = mid; } else hi = mid;
    }
    return best;
  }

  // Pool-adjacent-violators fit: cooling should not rise as time increases.
  function nonDecreasing(y) {
    var blocks = [], i;
    for (i = 0; i < y.length; i++) {
      blocks.push({ start: i, end: i, weight: 1, mean: y[i] });
      while (blocks.length > 1 && blocks[blocks.length - 2].mean > blocks[blocks.length - 1].mean) {
        var b = blocks.pop(), a = blocks.pop(), w = a.weight + b.weight;
        blocks.push({ start: a.start, end: b.end, weight: w, mean: (a.mean * a.weight + b.mean * b.weight) / w });
      }
    }
    var out = new Array(y.length);
    blocks.forEach(function (b) { for (var j = b.start; j <= b.end; j++) out[j] = b.mean; });
    return out;
  }

  // Fritsch-Carlson monotone cubic, sampled
  function sample(x, y) {
    var n = x.length, s = [], m = [], i, k, out = [];
    for (i = 0; i < n - 1; i++) s.push((y[i + 1] - y[i]) / (x[i + 1] - x[i]));
    m[0] = s[0]; m[n - 1] = s[n - 2];
    for (i = 1; i < n - 1; i++) {
      if (s[i - 1] * s[i] <= 0) m[i] = 0;
      else {
        var a = x[i] - x[i - 1], b = x[i + 1] - x[i], w1 = 2 * b + a, w2 = b + 2 * a;
        m[i] = (w1 + w2) / (w1 / s[i - 1] + w2 / s[i]);
      }
    }
    for (i = 0; i < n - 1; i++) {
      var h = x[i + 1] - x[i];
      for (k = 0; k <= 40; k++) {
        var t = k / 40, t2 = t * t, t3 = t2 * t;
        out.push([x[i] + t * h, (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h * m[i + 1]]);
      }
    }
    return out;
  }

  function points(P, opts) {
    var q = P.slice().sort(function (a, b) { return a[0] - b[0]; });
    if (mode === 'data' || q.length < 3) return q;
    var x = [], y = [], c = [];
    q.forEach(function (p) {
      var l = x.length - 1;
      if (l >= 0 && Math.abs(p[0] - x[l]) < 1e-6) { y[l] = (y[l] * c[l] + p[1]) / (c[l] + 1); c[l]++; }
      else { x.push(p[0]); y.push(p[1]); c.push(1); }
    });
    if (x.length < 3) return q;
    var fitted = auto(x, y, opts && opts.maxPx);
    if (opts && opts.monotone) fitted = nonDecreasing(fitted);
    return sample(x, fitted);
  }

  function path(P, opts) {
    return points(P, opts).map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
  }

  // x where the drawn curve crosses the horizontal screen line y, or null
  function xAtY(P, y, opts) {
    var q = points(P, opts), i;
    for (i = 0; i < q.length - 1; i++) {
      var a = q[i], b = q[i + 1];
      if (a[1] !== b[1] && (a[1] - y) * (b[1] - y) <= 0) return a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1]);
    }
    return null;
  }

  // for the PDF: print a copy of every graph in both views, then put the screen back
  var graphs = [];
  function removeCopies() {
    document.querySelectorAll('.print-graph').forEach(function (n) { n.remove(); });
    document.querySelectorAll('.print-original').forEach(function (n) { n.classList.remove('print-original'); });
  }
  window.addEventListener('beforeprint', function () {
    removeCopies();
    var chosen = mode;
    graphs.forEach(function (g) {
      MODES.forEach(function (md) {
        mode = md[0]; g.redraw();
        var box = document.createElement('div'), title = document.createElement('h3'), copy = g.before.cloneNode(true);
        box.className = 'print-graph';
        title.textContent = md[1];
        copy.removeAttribute('id');
        box.appendChild(title); box.appendChild(copy);
        g.before.parentNode.insertBefore(box, g.before);
      });
      mode = chosen; g.redraw();
      g.before.classList.add('print-original');
    });
  });
  window.addEventListener('afterprint', removeCopies);

  function controls(before, redraw, dataNote) {
    if (!before) return;
    graphs.push({ before: before, redraw: redraw });
    var box = document.createElement('div');
    box.className = 'no-print curve-modes';
    box.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:0;margin:10px 0;border:1px solid #143f82;border-radius:10px;overflow:hidden';
    var btns = MODES.map(function (md) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = md[1]; b.dataset.mode = md[0];
      b.style.cssText = 'padding:11px 8px;border:0;cursor:pointer;font:inherit;font-weight:600';
      b.addEventListener('click', function () {
        mode = md[0];
        try { localStorage.setItem(KEY, mode); } catch (e) {}
        paint(); redraw();
      });
      box.appendChild(b);
      return b;
    });
    var note = document.createElement('small');
    note.style.cssText = 'grid-column:1/-1;padding:5px 10px;text-align:center;background:#fff;color:#555;border-top:1px solid #143f82';
    box.appendChild(note);
    function paint() {
      btns.forEach(function (b) {
        var on = b.dataset.mode === mode;
        b.style.background = on ? '#143f82' : '#fff';
        b.style.color = on ? '#fff' : '#143f82';
        b.setAttribute('aria-pressed', on);
      });
      note.textContent = mode === 'data'
        ? (dataNote || 'Straight lines from each reading to the next, exactly as entered.')
        : (dataNote || 'A smoothed trend line. The original dots, readings and table results do not change.');
    }
    // hide the dots and squares for a while to see where the curve passes
    var lab = document.createElement('label');
    lab.style.cssText = 'grid-column:1/-1;display:block;padding:9px 10px;text-align:center;background:#fff;color:#143f82;font-weight:600;border-top:1px solid #143f82;cursor:pointer';
    lab.innerHTML = '<input type="checkbox" checked> Show points';
    lab.firstChild.addEventListener('change', function () { before.classList.toggle('hide-points', !this.checked); });
    box.appendChild(lab);
    paint();
    before.parentNode.insertBefore(box, before);
  }

  window.CurveSmooth = { path: path, xAtY: xAtY, controls: controls, mode: function () { return mode; } };
})();
