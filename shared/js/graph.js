/*
 * shared/js/graph.js: graph-paper style graphs for every practical (window.PhysGraph).
 *
 *   PhysGraph.draw(container, options)  draws an inline SVG graph with a fine grid
 *   PhysGraph.niceScale(min, max, {fromZero})  the scale rule (pure function, also used by the self-test)
 *
 * Look (owner request, README "Graph upgrade plan"):
 *  - every major unit is split into 10 small boxes on both axes (three line weights:
 *    thin for the small boxes, medium for the half unit, darker for the major line);
 *  - numbers at every major line and an axis title with its unit, on both axes;
 *  - a written scale statement under the graph ("1 big box = ..., 1 small box = ...");
 *  - the major step is 1, 2 or 5 times a power of ten, so there are about 5 to 10 big boxes per axis;
 *  - an axis that does not start at zero gets a break sign and a note.
 *
 * options:
 *   title: string                       graph title (optional)
 *   xTitle, yTitle: string              axis names, e.g. "height difference h"
 *   xUnit, yUnit: string                units, e.g. "cm" (shown in brackets and in the scale statement)
 *   series: [{ name, points:[{x,y}], marker:'circle'|'square'|'triangle'|'diamond', color,
 *              line:'none'|'straight'|'smooth', fit:true (least-squares line over the data range) }]
 *   lines: [{ x1, y1, x2, y2, color, dash, width, label }]   extra segments (tangent, horizontal line ...)
 *   xFromZero, yFromZero: true | false | undefined (undefined = automatic: start at 0 when the
 *                         smallest value is at most half of the largest, else break the axis)
 *   xAbsLabels: true                    label the X axis with absolute values (practical 1, side B on -X)
 *   emptyText: string                   shown instead of the graph when there are no points
 *
 * Returns { x, y, px, py, svg } (scales, pixel mappers, the SVG element) or null when empty.
 * Plain browser script, no library. PROVISIONAL look and sizes, to be tuned after the owner's check.
 */
(function (root) {
  'use strict';

  var uid = 0;

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function finite(v) { return typeof v === 'number' && isFinite(v); }
  function decimals(step) { return Math.max(0, -Math.floor(Math.log10(step) + 1e-9)); }
  function clean(x, step) { return Number(x.toFixed(Math.min(decimals(step), 12))); }
  var SUPS = { '0': '\u2070', '1': '\u00b9', '2': '\u00b2', '3': '\u00b3', '4': '\u2074', '5': '\u2075',
               '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079', '-': '\u207b' };
  // 0.000012 -> "1.2 \u00d7 10\u207b\u2075" (real superscripts, never the "1.2e-5" form)
  function sciPlain(v, digits) {
    var p = Number(v).toExponential(digits).split('e');
    var ex = String(parseInt(p[1], 10)).split('').map(function (c) { return SUPS[c] || c; }).join('');
    return p[0] + ' \u00d7 10' + ex;
  }
  function fmtNum(v) {
    var n = parseFloat(Number(v).toPrecision(6)), s = String(n);
    return s.indexOf('e') === -1 ? s : sciPlain(n, 3);
  }
  function fmtTick(v, step, abs) {
    if (abs) { v = Math.abs(v); }
    if (Math.abs(v) >= 1e6 || step < 1e-4) { return v === 0 ? '0' : sciPlain(v, 1); }
    var dec = decimals(step);
    var s = v.toFixed(dec);
    if (Number(s) === 0) { s = (0).toFixed(dec); }
    return s;
  }

  // The scale rule. Returns { lo, hi, major, minor, majors, broken }.
  function niceScale(min, max, o) {
    o = o || {};
    var a = min, b = max, broken = false;
    var zero = o.fromZero === true;
    if (o.fromZero === undefined || o.fromZero === null) {
      zero = (min >= 0 && min <= 0.5 * max) || (max <= 0 && max >= 0.5 * min);
    }
    if (zero) {
      if (a > 0) { a = 0; }
      if (b < 0) { b = 0; }
    } else if (min > 0 || max < 0) {
      broken = true;                       // the axis does not include 0
    }
    if (!(b > a)) {
      var pad = Math.abs(a) * 0.1 || 1;
      a -= pad; b += pad;
    }
    var span = b - a;
    var p = Math.pow(10, Math.floor(Math.log10(span / 10)));
    var mults = [1, 2, 5, 10], step = p, i;
    for (i = 0; i < mults.length; i++) {
      step = mults[i] * p;
      if (span / step <= 10 + 1e-9) { break; }
    }
    var lo = clean(Math.floor(a / step + 1e-9) * step, step);
    var hi = clean(Math.ceil(b / step - 1e-9) * step, step);
    if (hi === lo) { hi = clean(lo + step, step); }
    var minor = clean(step / 10, step / 10);
    return { lo: lo, hi: hi, major: step, minor: minor, majors: Math.round((hi - lo) / step), broken: broken };
  }

  function injectStyle() {
    if (typeof document === 'undefined' || document.getElementById('physgraph-style')) { return; }
    var st = document.createElement('style');
    st.id = 'physgraph-style';
    st.textContent =
      '.graph-wrap{margin:12px 0}' +
      '.graph-scroll{overflow-x:auto;border:1px solid #cfd8e6;border-radius:8px;background:#fff}' +
      '.graph-scroll svg{display:block;min-width:720px;width:100%;height:auto}' +
    '.graph-badge{display:inline-block;margin:0 0 6px;padding:2px 10px;border-radius:999px;background:#e6effc;color:#143f82;font-size:.85rem;font-weight:700}' +
      '.graph-scale{font-size:.92rem;margin:8px 0 4px}' +
      '.graph-data summary{cursor:pointer;color:#143f82;font-size:.92rem}' +
      '.graph-data table{border-collapse:collapse;margin:6px 0;font-size:.88rem}' +
      '.graph-data th,.graph-data td{border:1px solid #cfd8e6;padding:2px 8px;text-align:right}' +
      '@media print{.graph-scroll{overflow:visible;border:0}.graph-scroll svg{min-width:0}}';
    document.head.appendChild(st);
  }

  function markerSvg(shape, cx, cy, color) {
    var x = cx.toFixed(1), y = cy.toFixed(1), c = ' fill="' + color + '" stroke="#fff" stroke-width="1.2"';
    if (shape === 'square') { return '<rect x="' + (cx - 6).toFixed(1) + '" y="' + (cy - 6).toFixed(1) + '" width="12" height="12"' + c + '/>'; }
    if (shape === 'triangle') { return '<path d="M' + x + ' ' + (cy - 6).toFixed(1) + ' L' + (cx + 5.5).toFixed(1) + ' ' + (cy + 4.5).toFixed(1) + ' L' + (cx - 5.5).toFixed(1) + ' ' + (cy + 4.5).toFixed(1) + ' Z"' + c + '/>'; }
    if (shape === 'diamond') { return '<path d="M' + x + ' ' + (cy - 6).toFixed(1) + ' L' + (cx + 6).toFixed(1) + ' ' + y + ' L' + x + ' ' + (cy + 6).toFixed(1) + ' L' + (cx - 6).toFixed(1) + ' ' + y + ' Z"' + c + '/>'; }
    return '<circle cx="' + x + '" cy="' + y + '" r="6"' + c + '/>';
  }

  function smoothPath(P) {
    var d = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1), i;
    for (i = 0; i < P.length - 1; i++) {
      var p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2;
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' +
        (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' +
        p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }

  function olsLine(pts) {
    var n = pts.length, sx = 0, sy = 0, i;
    if (n < 2) { return null; }
    for (i = 0; i < n; i++) { sx += pts[i].x; sy += pts[i].y; }
    var mx = sx / n, my = sy / n, sxx = 0, sxy = 0;
    for (i = 0; i < n; i++) { sxx += (pts[i].x - mx) * (pts[i].x - mx); sxy += (pts[i].x - mx) * (pts[i].y - my); }
    if (!(sxx > 0)) { return null; }
    var slope = sxy / sxx;
    return { slope: slope, intercept: my - slope * mx };
  }

  function draw(container, o) {
    o = o || {};
    injectStyle();
    var palette = ['#1f5fbf', '#d9730d', '#2e7d32', '#b3261e'];
    var shapes = ['circle', 'square', 'triangle', 'diamond'];
    var series = (o.series || []).map(function (s, i) {
      return {
        name: s.name || '', marker: s.marker || shapes[i % 4], color: s.color || palette[i % 4],
        line: s.line || 'none', fit: !!s.fit,
        pts: (s.points || []).filter(function (p) { return p && finite(p.x) && finite(p.y); })
      };
    });
    var extra = (o.lines || []).filter(function (l) { return finite(l.x1) && finite(l.y1) && finite(l.x2) && finite(l.y2); });
    var xs = [], ys = [];
    series.forEach(function (s) { s.pts.forEach(function (p) { xs.push(p.x); ys.push(p.y); }); });
    if (!xs.length) {
      container.innerHTML = '<p class="muted">' + esc(o.emptyText || 'Enter the readings to see the graph.') + '</p>';
      return null;
    }
    extra.forEach(function (l) { xs.push(l.x1, l.x2); ys.push(l.y1, l.y2); });

    var X = niceScale(Math.min.apply(null, xs), Math.max.apply(null, xs), { fromZero: o.xFromZero });
    var Y = niceScale(Math.min.apply(null, ys), Math.max.apply(null, ys), { fromZero: o.yFromZero });

    var W = o.width || 900, H = o.height || 620;
    var L = 96, R = 26, T = o.title ? 52 : 34, B = 84, pw = W - L - R, ph = H - T - B;
    function px(x) { return L + (x - X.lo) / (X.hi - X.lo) * pw; }
    function py(y) { return T + ph - (y - Y.lo) / (Y.hi - Y.lo) * ph; }

    var minor = '', half = '', major = '', i, seg;
    for (i = 0; i <= X.majors * 10; i++) {
      seg = 'M' + px(X.lo + i * X.minor).toFixed(2) + ' ' + T + ' V' + (T + ph);
      if (i % 10 === 0) { major += seg; } else if (i % 5 === 0) { half += seg; } else { minor += seg; }
    }
    for (i = 0; i <= Y.majors * 10; i++) {
      seg = 'M' + L + ' ' + py(Y.lo + i * Y.minor).toFixed(2) + ' H' + (L + pw);
      if (i % 10 === 0) { major += seg; } else if (i % 5 === 0) { half += seg; } else { minor += seg; }
    }

    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' +
      esc((o.title || 'Graph') + ': ' + (o.yTitle || 'y') + ' against ' + (o.xTitle || 'x') + ', ' + series.length + ' data set(s)') + '">';
    s += '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#fff"/>';
    s += '<path d="' + minor + '" stroke="#e1e7f0" stroke-width="0.6" fill="none"/>';
    s += '<path d="' + half + '" stroke="#c3cddc" stroke-width="0.9" fill="none"/>';
    s += '<path d="' + major + '" stroke="#8795ad" stroke-width="1.1" fill="none"/>';
    if (X.lo < 0 && X.hi > 0) { s += '<line x1="' + px(0).toFixed(2) + '" y1="' + T + '" x2="' + px(0).toFixed(2) + '" y2="' + (T + ph) + '" stroke="#1c2430" stroke-width="1.8"/>'; }
    if (Y.lo < 0 && Y.hi > 0) { s += '<line x1="' + L + '" y1="' + py(0).toFixed(2) + '" x2="' + (L + pw) + '" y2="' + py(0).toFixed(2) + '" stroke="#1c2430" stroke-width="1.8"/>'; }
    s += '<rect x="' + L + '" y="' + T + '" width="' + pw + '" height="' + ph + '" fill="none" stroke="#1c2430" stroke-width="1.6"/>';

    // numbers at every major line
    s += '<g font-family="system-ui,Arial,sans-serif" font-size="14" fill="#1c2430">';
    for (i = 0; i <= X.majors; i++) {
      var xv = X.lo + i * X.major;
      s += '<text x="' + px(xv).toFixed(1) + '" y="' + (T + ph + 21) + '" text-anchor="middle">' + fmtTick(xv, X.major, o.xAbsLabels) + '</text>';
    }
    for (i = 0; i <= Y.majors; i++) {
      var yv = Y.lo + i * Y.major;
      s += '<text x="' + (L - 8) + '" y="' + (py(yv) + 5).toFixed(1) + '" text-anchor="end">' + fmtTick(yv, Y.major, false) + '</text>';
    }
    var xLab = (o.xTitle || '') + (o.xUnit ? ' (' + o.xUnit + ')' : '');
    var yLab = (o.yTitle || '') + (o.yUnit ? ' (' + o.yUnit + ')' : '');
    s += '<text x="' + (L + pw / 2) + '" y="' + (T + ph + 58) + '" text-anchor="middle" font-size="16" font-weight="600">' + esc(xLab) + '</text>';
    s += '<text x="20" y="' + (T + ph / 2) + '" text-anchor="middle" font-size="16" font-weight="600" transform="rotate(-90 20 ' + (T + ph / 2) + ')">' + esc(yLab) + '</text>';
    if (o.title) { s += '<text x="' + (L + pw / 2) + '" y="22" text-anchor="middle" font-size="15" font-weight="700">' + esc(o.title) + '</text>'; }
    s += '</g>';

    // break signs when an axis does not start at zero
    if (X.broken) { s += '<path d="M' + (L + 14) + ' ' + (T + ph + 7) + ' L' + (L + 22) + ' ' + (T + ph - 7) + ' M' + (L + 20) + ' ' + (T + ph + 7) + ' L' + (L + 28) + ' ' + (T + ph - 7) + '" stroke="#b3261e" stroke-width="2" fill="none"/>'; }
    if (Y.broken) { s += '<path d="M' + (L - 7) + ' ' + (T + ph - 14) + ' L' + (L + 7) + ' ' + (T + ph - 22) + ' M' + (L - 7) + ' ' + (T + ph - 20) + ' L' + (L + 7) + ' ' + (T + ph - 28) + '" stroke="#b3261e" stroke-width="2" fill="none"/>'; }

    // data, clipped to the plot area
    var cid = 'pgclip' + (++uid);
    s += '<clipPath id="' + cid + '"><rect x="' + L + '" y="' + T + '" width="' + pw + '" height="' + ph + '"/></clipPath><g clip-path="url(#' + cid + ')">';
    extra.forEach(function (l) {
      s += '<line x1="' + px(l.x1).toFixed(1) + '" y1="' + py(l.y1).toFixed(1) + '" x2="' + px(l.x2).toFixed(1) + '" y2="' + py(l.y2).toFixed(1) +
        '" stroke="' + (l.color || '#b3261e') + '" stroke-width="' + (l.width || 1.8) + '"' + (l.dash ? ' stroke-dasharray="' + esc(l.dash) + '"' : '') + '/>';
    });
    series.forEach(function (sr) {
      var sorted = sr.pts.slice().sort(function (a, b) { return a.x - b.x; });
      var P = sorted.map(function (p) { return [px(p.x), py(p.y)]; });
      if (sr.fit) {
        var f = olsLine(sorted);
        if (f) {
          var xa = sorted[0].x, xb = sorted[sorted.length - 1].x;
          s += '<line x1="' + px(xa).toFixed(1) + '" y1="' + py(f.slope * xa + f.intercept).toFixed(1) + '" x2="' + px(xb).toFixed(1) + '" y2="' + py(f.slope * xb + f.intercept).toFixed(1) +
            '" stroke="' + sr.color + '" stroke-width="1.8"/>';
        }
      }
      if (sr.line === 'smooth' && P.length >= 3) { s += '<path d="' + smoothPath(P) + '" fill="none" stroke="' + sr.color + '" stroke-width="1.8"/>'; }
      else if (sr.line !== 'none' && P.length >= 2) { s += '<polyline points="' + P.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' ') + '" fill="none" stroke="' + sr.color + '" stroke-width="1.8"/>'; }
      P.forEach(function (q) { s += markerSvg(sr.marker, q[0], q[1], sr.color); });
    });
    s += '</g>';

    // legend (only when a series has a name)
    var lx = L, named = series.filter(function (q) { return q.name; });
    if (named.length) {
      s += '<g font-family="system-ui,Arial,sans-serif" font-size="14" fill="#1c2430">';
      named.forEach(function (q) {
        s += markerSvg(q.marker, lx + 6, T - 12, q.color) + '<text x="' + (lx + 16) + '" y="' + (T - 8) + '">' + esc(q.name) + '</text>';
        lx += 34 + q.name.length * 8;
      });
      s += '</g>';
    }
    s += '</svg>';

    // scale statement, and a table of the plotted values
    function sc(name, unit, S) {
      var u = unit ? ' ' + unit : '';
      return name + ' axis: 1 big box = ' + fmtNum(S.major) + u + ' (1 small box = ' + fmtNum(S.minor) + u + ')' +
        (S.broken ? '; this axis starts at ' + fmtNum(S.lo) + u + ', not at 0 (marked with a break sign)' : '') + '.';
    }
    var scale = '<p class="graph-scale"><strong>Scale:</strong> ' + esc(sc('X', o.xUnit, X)) + ' ' + esc(sc('Y', o.yUnit, Y)) + '</p>';
    var rows = '';
    series.forEach(function (sr) {
      sr.pts.slice(0, 80).forEach(function (p) {
        rows += '<tr><td>' + esc(sr.name || 'data') + '</td><td>' + fmtNum(p.x) + '</td><td>' + fmtNum(p.y) + '</td></tr>';
      });
    });
    var data = '<details class="graph-data"><summary>Plotted values</summary><table><tr><th>set</th><th>' + esc(o.xTitle || 'x') + '</th><th>' +
      esc(o.yTitle || 'y') + '</th></tr>' + rows + '</table></details>';

    container.innerHTML = '<div class="graph-wrap"><p class="graph-badge">Your graph, drawn from the readings you entered</p><div class="graph-scroll">' + s + '</div>' + scale + data + '</div>';
    return { x: X, y: Y, px: px, py: py, svg: container.querySelector('svg') };
  }

  var api = { draw: draw, niceScale: niceScale };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
  else { root.PhysGraph = api; }
})(typeof window !== 'undefined' ? window : this);
