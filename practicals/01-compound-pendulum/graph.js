/*
 * Practical 1: graph of time period T against distance from C.G. (from Table 1.1).
 * Side A is on +X, side B on -X, Y axis in the middle, as in the manual.
 * Reads the inputs of #tableA and #tableB and redraws on every change.
 * Needs data.js (PracticalData) loaded first.
 */
(function () {
  'use strict';
  var D = window.PracticalData;
  var host = document.getElementById('plot');
  var pair = document.getElementById('pair');
  if (!host || !pair || !D) return;

  var N = D.constants.oscillations;
  var COL = { A: '#1f5fbf', B: '#b26a00' };

  function num(v) {
    var x = parseFloat(v);
    return isFinite(x) ? x : null;
  }

  function readSide(tableId) {
    var pts = [];
    document.querySelectorAll('#' + tableId + ' tr[data-row]').forEach(function (tr) {
      var get = function (n) { return tr.querySelector('[data-f="' + n + '"]'); };
      var t1 = num(get('time1').value), t2 = num(get('time2').value), d = num(get('distance').value);
      if (t1 === null || t2 === null || d === null || d <= 0) return;
      pts.push({ d: d, T: (t1 + t2) / 2 / N });
    });
    pts.sort(function (a, b) { return a.d - b.d; });
    return pts;
  }

  function niceStep(range, maxTicks) {
    var raw = range / maxTicks;
    if (!(raw > 0)) return 1;
    var mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var steps = [1, 2, 2.5, 5, 10];
    for (var i = 0; i < steps.length; i++) {
      if (steps[i] * mag >= raw) return steps[i] * mag;
    }
    return 10 * mag;
  }

  function label(v) { return String(+v.toFixed(3)); }

  // smooth curve through screen points (Catmull-Rom turned into cubic Bezier pieces)
  function smooth(p) {
    if (p.length < 2) return '';
    var f = function (v) { return v.toFixed(1); };
    var d = 'M' + f(p[0][0]) + ' ' + f(p[0][1]);
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      d += ' C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) +
           ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) +
           ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return d;
  }

  // the original curve (Catmull-Rom as cubic Bezier pieces), used for "Data graph"
  function original(p) {
    var f = function (v) { return v.toFixed(1); };
    var d = 'M' + f(p[0][0]) + ' ' + f(p[0][1]);
    for (var i = 0; i < p.length - 1; i++) {
      var p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
      d += ' C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) +
           ' ' + f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) +
           ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return d;
  }

  function draw() {
    var A = readSide('tableA'), B = readSide('tableB');
    var all = A.concat(B);
    if (!all.length) {
      host.innerHTML = '<p class="muted">Enter the readings in Table 1.1 (time for 20 oscillations twice, and the distance from C.G.) and the graph is drawn here, side A on +X and side B on &minus;X.</p>';
      return;
    }

    var W = Math.max(300, +host.dataset.baseW || host.clientWidth || 700);   // baseW is set while zoomed (graphview.js)
    var H = Math.round(Math.min(620, Math.max(380, W * 0.7)));
    var narrow = W < 520;
    var plotL = narrow ? 54 : 66, plotR = W - 14, plotT = 34, plotB = H - 52;

    var dMax = Math.max.apply(null, all.map(function (q) { return q.d; }));
    var tMin = Math.min.apply(null, all.map(function (q) { return q.T; }));
    var tMax = Math.max.apply(null, all.map(function (q) { return q.T; }));
    var pad = (tMax - tMin) * 0.08 || 0.1;
    var xStep = niceStep(dMax, narrow ? 3 : 5);
    var xMax = Math.ceil(dMax / xStep) * xStep;
    var yStep = niceStep(tMax - tMin + 2 * pad, narrow ? 5 : 8);
    var yMin = Math.floor((tMin - pad) / yStep) * yStep;
    var yMax = Math.ceil((tMax + pad) / yStep) * yStep;

    var x0 = (plotL + plotR) / 2;
    var sx = (plotR - plotL) / 2 / xMax;
    var sy = (plotB - plotT) / (yMax - yMin);
    var X = function (side, d) { return x0 + (side === 'A' ? d : -d) * sx; };
    var Y = function (t) { return plotB - (t - yMin) * sy; };

    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" ' +
            'aria-label="Graph of time period T against distance from C.G., side A on +X and side B on -X" ' +
            'xmlns="http://www.w3.org/2000/svg" style="max-width:' + W + 'px">' +
            '<rect x="0.5" y="0.5" width="' + (W - 1) + '" height="' + (H - 1) + '" fill="#fff" stroke="#cfd8e6"/>';

    // graph paper: 10 small boxes in every unit of length (100 in every unit of area), darker line at every unit
    if (window.GraphPaper) {
      s += GraphPaper.lines({ left: plotL, right: plotR, top: plotT, bottom: plotB,
        xFrom: 0, xTo: xMax, xStep: xStep, xMap: function (q) { return x0 + q * sx; },
        yFrom: yMin, yTo: yMax, yStep: yStep, yMap: Y });
      s += GraphPaper.lines({ left: plotL, right: plotR, top: plotT, bottom: plotB,
        xFrom: 0, xTo: xMax, xStep: xStep, xMap: function (q) { return x0 - q * sx; } });
    }
    // tick labels: Y scale on the LEFT edge, X scale along the bottom (side B and side A both counted outwards from 0)
    var k, v;
    for (k = 0; yMin + k * yStep <= yMax + 1e-9; k++) {
      v = yMin + k * yStep;
      s += '<text x="' + (plotL - 6) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="12" fill="#1c2430">' + label(v) + '</text>';
    }
    for (k = -Math.round(xMax / xStep); k <= Math.round(xMax / xStep); k++) {
      var gx = x0 + k * xStep * sx;
      s += '<text x="' + gx.toFixed(1) + '" y="' + (plotB + 17) + '" text-anchor="middle" font-size="12" fill="#1c2430">' + label(Math.abs(k) * xStep) + '</text>';
    }

    // axes: X axis at the bottom, Y axis in the middle, plus a frame so the left scale belongs to the graph
    s += '<line x1="' + plotL + '" y1="' + plotB + '" x2="' + plotR + '" y2="' + plotB + '" stroke="#1c2430" stroke-width="1.5"/>' +
         '<line x1="' + plotL + '" y1="' + plotT + '" x2="' + plotL + '" y2="' + plotB + '" stroke="#1c2430" stroke-width="1.5"/>' +
         '<line x1="' + x0 + '" y1="' + plotT + '" x2="' + x0 + '" y2="' + plotB + '" stroke="#1c2430" stroke-width="1.5"/>';

    // curves and points
    [['B', B], ['A', A]].forEach(function (pair2) {
      var side = pair2[0], pts = pair2[1];
      var sc = pts.map(function (q) { return [X(side, q.d), Y(q.T)]; });
      if (sc.length > 1) {
        s += '<path d="' + (CurveSmooth.mode() === 'data' ? original(sc) : CurveSmooth.path(sc)) + '" fill="none" stroke="' + COL[side] + '" stroke-width="2"/>';
      }
      sc.forEach(function (c) {
        s += side === 'A'
          ? '<circle cx="' + c[0].toFixed(1) + '" cy="' + c[1].toFixed(1) + '" r="4.5" fill="' + COL.A + '"/>'
          : '<rect x="' + (c[0] - 4.5).toFixed(1) + '" y="' + (c[1] - 4.5).toFixed(1) + '" width="9" height="9" fill="' + COL.B + '"/>';
      });
    });

    // titles and legend
    s += '<text x="' + (x0 + 6) + '" y="' + (plotT + 12) + '" font-size="12" fill="#1c2430">Time period T (s)</text>' +
         '<text x="' + x0 + '" y="' + (H - 8) + '" text-anchor="middle" font-size="12" fill="#1c2430">Distance from C.G. (cm)</text>' +
         '<text x="' + (plotL + 4) + '" y="18" font-size="12" font-weight="700" fill="' + COL.B + '">\u25A0 Side B (\u2212X)</text>' +
         '<text x="' + (plotR - 4) + '" y="18" text-anchor="end" font-size="12" font-weight="700" fill="' + COL.A + '">\u25CF Side A (+X)</text>';
    s += '</svg>';
    if (yMin > 0) {
      s += '<p class="muted">The Y axis starts at ' + label(yMin) + ' s, not at zero.</p>';
    }
    host.innerHTML = s;
  }

  CurveSmooth.controls(host, draw, 'The original curve through your readings.');
  pair.addEventListener('input', draw);
  window.addEventListener('resize', draw);
  draw();
})();
