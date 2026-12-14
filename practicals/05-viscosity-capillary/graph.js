/*
 * Practical 5: graph of the mean flow rate V (cc/s) against the height difference h (cm), drawn from Table 5.2.
 * Uses the shared graph paper: 10 small boxes in every unit of length (100 small boxes in every unit square),
 * with a darker line at every unit. Moving the mouse (or a finger) over the graph snaps to the nearest small-box
 * corner and shows its coordinates, so any point can be read off easily.
 *
 * ViscosityGraph.draw(points, fit)
 *   points: [{x: h, y: mean V}]    fit: {slope, intercept} or null (least-squares line of V against h)
 * Needs shared/js/graphpaper.js and a <div id="plotBox"> and <p id="plotNote"> in index.html.
 * To remove: delete this file, its <script> tag, the "Graph" card and the ViscosityGraph.draw call in index.html.
 */
window.ViscosityGraph = (function () {
  'use strict';
  var W = 760, H = 540, L = 86, R = 28, T = 40, B = 70, PW = W - L - R, PH = H - T - B;
  var XSTEP = 0.5;                       // one unit on the h axis, cm (the manual keeps h between 0.5 and 3 cm)

  function draw(points, fit) {
    var host = document.getElementById('plotBox');
    var note = document.getElementById('plotNote');
    if (!host) { return; }
    var i, k, s, maxX = 3, maxY = 0;
    for (i = 0; i < points.length; i++) {
      if (points[i].x > maxX) { maxX = points[i].x; }
      if (points[i].y > maxY) { maxY = points[i].y; }
    }
    if (!(maxY > 0)) { maxY = 1; }
    var xmax = Math.ceil(maxX / XSTEP - 1e-9) * XSTEP;
    var ystep = GraphPaper.niceStep(maxY * 1.05, 6);
    var ymax = Math.ceil(maxY * 1.05 / ystep - 1e-9) * ystep;
    function X(h) { return L + h / xmax * PW; }
    function Y(v) { return T + (ymax - v) / ymax * PH; }

    s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="max-width:' + W + 'px;touch-action:none" role="img" aria-label="Graph of mean flow rate in cubic centimetres per second against height difference in centimetres, drawn from your Table 5.2">';
    s += '<rect x="' + L + '" y="' + T + '" width="' + PW + '" height="' + PH + '" fill="#fff" stroke="#333" stroke-width="1.2"/>';
    // graph paper: 10 small boxes in every unit of length (100 in every unit of area), darker line at every unit
    s += GraphPaper.lines({ left: L, right: L + PW, top: T, bottom: T + PH,
      xFrom: 0, xTo: xmax, xStep: XSTEP, xMap: X, yFrom: 0, yTo: ymax, yStep: ystep, yMap: Y });
    // scale numbers at every unit
    for (k = 0; k * XSTEP <= xmax + 1e-9; k++) {
      s += '<text x="' + X(k * XSTEP).toFixed(1) + '" y="' + (T + PH + 20) + '" font-size="15" text-anchor="middle" fill="#1c2430">' + GraphPaper.label(k * XSTEP) + '</text>';
    }
    for (k = 0; k * ystep <= ymax + 1e-9; k++) {
      s += '<text x="' + (L - 8) + '" y="' + (Y(k * ystep) + 5).toFixed(1) + '" font-size="15" text-anchor="end" fill="#1c2430">' + GraphPaper.label(k * ystep) + '</text>';
    }
    s += '<text x="' + (L + PW / 2) + '" y="' + (H - 12) + '" font-size="16" text-anchor="middle" fill="#1c2430">Height difference h (cm)</text>';
    s += '<text transform="translate(20 ' + (T + PH / 2) + ') rotate(-90)" font-size="16" text-anchor="middle" fill="#1c2430">Flow rate V (cc/s)</text>';

    // least-squares line, clipped to the plot area
    if (fit && isFinite(fit.slope) && isFinite(fit.intercept) && fit.slope !== 0) {
      var xa = 0, xb = xmax, x0 = (0 - fit.intercept) / fit.slope, x1 = (ymax - fit.intercept) / fit.slope;
      var lo = Math.min(x0, x1), hi = Math.max(x0, x1);
      xa = Math.max(xa, lo); xb = Math.min(xb, hi);
      if (xa < xb) {
        s += '<line x1="' + X(xa).toFixed(1) + '" y1="' + Y(fit.slope * xa + fit.intercept).toFixed(1) + '" x2="' + X(xb).toFixed(1) + '" y2="' + Y(fit.slope * xb + fit.intercept).toFixed(1) + '" stroke="#1f5fbf" stroke-width="1.8"><title>Least-squares line: slope = ' + window.PhysMaths.formatSig(fit.slope, 3) + ' cc/s per cm</title></line>';
      }
    }
    // the points, with their values on hover
    for (i = 0; i < points.length; i++) {
      s += '<circle cx="' + X(points[i].x).toFixed(1) + '" cy="' + Y(points[i].y).toFixed(1) + '" r="6.5" fill="#143f82" stroke="#fff" stroke-width="1.5"><title>h = ' + window.PhysMaths.plain(points[i].x) + ' cm, V = ' + window.PhysMaths.formatSig(points[i].y, 3) + ' cc/s</title></circle>';
    }
    // crosshair and coordinate read-out, moved by the mouse or a finger (hidden until then)
    s += '<g id="vgCross" style="display:none;pointer-events:none">' +
      '<line id="vgV" y1="' + T + '" y2="' + (T + PH) + '" stroke="#b3261e" stroke-width="1" stroke-dasharray="4 3"/>' +
      '<line id="vgH" x1="' + L + '" x2="' + (L + PW) + '" stroke="#b3261e" stroke-width="1" stroke-dasharray="4 3"/>' +
      '<rect id="vgBox" x="' + (L + PW - 200) + '" y="' + (T + 6) + '" width="194" height="26" rx="4" fill="#fff" stroke="#b3261e"/>' +
      '<text id="vgTxt" x="' + (L + PW - 103) + '" y="' + (T + 24) + '" font-size="14" text-anchor="middle" fill="#b3261e"></text></g>';
    s += '</svg>';
    host.innerHTML = s;

    var svg = host.firstChild;
    var subX = XSTEP / 10, subY = ystep / 10;
    function move(ev) {
      var pt = ev.touches ? ev.touches[0] : ev;
      var r = svg.getBoundingClientRect();
      var px = (pt.clientX - r.left) / r.width * W, py = (pt.clientY - r.top) / r.height * H;
      var cross = svg.querySelector('#vgCross');
      if (px < L || px > L + PW || py < T || py > T + PH) { cross.style.display = 'none'; return; }
      var h = Math.round((px - L) / PW * xmax / subX) * subX;     // snap to the nearest small-box corner
      var v = Math.round((T + PH - py) / PH * ymax / subY) * subY;
      svg.querySelector('#vgV').setAttribute('x1', X(h)); svg.querySelector('#vgV').setAttribute('x2', X(h));
      svg.querySelector('#vgH').setAttribute('y1', Y(v)); svg.querySelector('#vgH').setAttribute('y2', Y(v));
      svg.querySelector('#vgTxt').textContent = 'h = ' + GraphPaper.label(h) + ' cm, V = ' + GraphPaper.label(v) + ' cc/s';
      cross.style.display = '';
    }
    function leave() { svg.querySelector('#vgCross').style.display = 'none'; }
    svg.addEventListener('mousemove', move);
    svg.addEventListener('mouseleave', leave);
    svg.addEventListener('touchstart', move, { passive: true });
    svg.addEventListener('touchmove', move, { passive: true });
    svg.addEventListener('touchend', leave);

    if (note) {
      note.textContent = points.length ? 'Each small box is ' + GraphPaper.label(subX) + ' cm across and ' + GraphPaper.label(subY) + ' cc/s high (10 by 10 small boxes in every unit square). Move the pointer over the graph to read coordinates.' :
        'Fill in h, the volumes and the times in Table 5.2 to see your points here.';
    }
  }

  return { draw: draw };
})();
