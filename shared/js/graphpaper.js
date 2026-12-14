
/*
 * GRAPH PAPER helper (shared). Draws the grid of graph paper as SVG lines:
 * 10 small boxes in every unit of length (so 100 small boxes in every unit of area),
 * with a darker line at every unit. "One unit" is the step between the labelled tick marks
 * of the graph, so the small boxes always follow the scale printed on the axes.
 *
 * GraphPaper.lines({
 *   left, right, top, bottom,            // plot area in screen pixels
 *   xFrom, xTo, xStep, xMap,             // optional: vertical lines. xMap(value) gives the screen x
 *   yFrom, yTo, yStep, yMap              // optional: horizontal lines. yMap(value) gives the screen y
 * })  returns a string of SVG (two <g> groups, small lines first, unit lines on top).
 *
 * Small lines are left out when they would be closer than about 2.5 px (very small screens).
 * Used by the live graphs of practicals 1, 3, 4, 5 and 7.
 * To remove: delete this file and its <script> tag and the GraphPaper block in each graph.
 */
window.GraphPaper = (function () {
  'use strict';
  var MINOR = { stroke: '#d3dcea', width: '0.7' };
  var MAJOR = { stroke: '#9db0cc', width: '1.1' };

  function f(v) { return v.toFixed(1); }

  function lines(o) {
    var minor = '', major = '';

    function run(from, to, step, map, vertical) {
      if (!(step > 0) || typeof map !== 'function') return;
      var sub = step / 10;
      var showMinor = Math.abs(map(sub) - map(0)) >= 2.5;
      var k0 = Math.ceil(from / sub - 1e-9), k1 = Math.floor(to / sub + 1e-9);
      for (var k = k0; k <= k1; k++) {
        var isMajor = (k % 10 === 0);
        if (!isMajor && !showMinor) continue;
        var p = f(map(k * sub));
        var seg = vertical
          ? '<line x1="' + p + '" y1="' + o.top + '" x2="' + p + '" y2="' + o.bottom + '"/>'
          : '<line x1="' + o.left + '" y1="' + p + '" x2="' + o.right + '" y2="' + p + '"/>';
        if (isMajor) major += seg; else minor += seg;
      }
    }

    run(o.xFrom, o.xTo, o.xStep, o.xMap, true);
    run(o.yFrom, o.yTo, o.yStep, o.yMap, false);
    return '<g stroke="' + MINOR.stroke + '" stroke-width="' + MINOR.width + '">' + minor + '</g>' +
           '<g stroke="' + MAJOR.stroke + '" stroke-width="' + MAJOR.width + '">' + major + '</g>';
  }

  // a "nice" step (1, 2, 2.5, 5 or 10 times a power of ten) that gives at most about maxTicks steps over range
  function niceStep(range, maxTicks) {
    var raw = range / maxTicks;
    if (!(raw > 0)) return 1;
    var mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var steps = [1, 2, 2.5, 5, 10];
    for (var i = 0; i < steps.length; i++) {
      if (steps[i] * mag >= raw - 1e-12) return steps[i] * mag;
    }
    return 10 * mag;
  }

  // tick label text without floating-point noise
  function label(v) { return String(+v.toFixed(4)); }

  return { lines: lines, niceStep: niceStep, label: label };
})();
