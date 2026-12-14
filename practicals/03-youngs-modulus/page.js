/*
 * Practical 3 page logic: Table 3.1 (load versus depression) and the Young's modulus calculation.
 * Needs shared/js/maths.js (PhysMaths) and data.js (PracticalData) loaded first.
 * All checks and limits come from data.js (PROVISIONAL values).
 */
(function () {
  'use strict';
  var M = window.PhysMaths, D = window.PracticalData;
  var loads = D.table31.loadsKg;
  var STD = D.constants.standardY;
  var state = { a: null, aList: [], slope: null };

  function num(v) { var x = parseFloat(v); return isFinite(x) ? x : null; }
  function fmt(x, d) { return M.formatFixed(x, d); }
  function frac(n, d) { return '<span class="frac"><span>' + n + '</span><span>' + d + '</span></span>'; }
  function sci(x, d) {
    var p = x.toExponential(d).split('e');
    return p[0] + ' &times; 10<sup>' + String(parseInt(p[1], 10)).replace('-', '&minus;') + '</sup>';
  }
  function el(id) { return document.getElementById(id); }
  function clearFlags(c) { c.classList.remove('flag-warn', 'flag-bad'); c.title = ''; }

  function flagInput(input, value, range) {
    clearFlags(input);
    if (value === null) return;
    if (value < range.min || value > range.max) {
      input.classList.add('flag-bad');
      input.title = D.hints.outOfRange;
    }
  }

  el('stdY').innerHTML = sci(STD, 0);

  // ---- Table 3.1 ----
  var table = el('table31');
  var head =
    '<tr><th rowspan="2">No. of obs.</th><th rowspan="2">Load in kg</th>' +
    '<th colspan="2">Microscope reading</th><th rowspan="2">Mean Reading (cm)</th>' +
    '<th rowspan="2">Depression (cm)</th><th rowspan="2">Depression for 2 kg (cm)</th></tr>' +
    '<tr><th>Load Increasing (cm)</th><th>Load Decreasing (cm)</th></tr>';
  function inp(f) { return '<td><input class="num" data-f="' + f + '" type="number" step="any" inputmode="decimal"></td>'; }
  var body = '';
  for (var i = 0; i < loads.length; i++) {
    body += '<tr data-i="' + i + '"><td>' + (i + 1) + '</td><td>' + loads[i] + '</td>' +
      inp('inc') + inp('dec') +
      '<td class="calc" data-f="mean"></td><td class="calc" data-f="dep"></td><td class="calc" data-f="dep2"></td></tr>';
  }
  table.innerHTML = head + body;

  function updateTable() {
    var rows = table.querySelectorAll('tr[data-i]');
    var ym = [], dep2list = [];

    // mean reading per row, input range and increasing/decreasing agreement
    rows.forEach(function (tr, i) {
      var inc = tr.querySelector('[data-f="inc"]'), dec = tr.querySelector('[data-f="dec"]');
      var a = num(inc.value), b = num(dec.value);
      flagInput(inc, a, D.plausible.microscope);
      flagInput(dec, b, D.plausible.microscope);
      var m = null;
      if (a !== null && b !== null) m = (a + b) / 2; else if (a !== null) m = a; else if (b !== null) m = b;
      ym[i] = m;
      var cell = tr.querySelector('[data-f="mean"]');
      clearFlags(cell);
      if (m === null) { cell.textContent = ''; }
      else {
        cell.textContent = fmt(m, 4);
        cell.title = (a !== null && b !== null) ? '(' + a + ' + ' + b + ') / 2 = ' + m : 'only one reading entered: ' + m;
      }
      if (a !== null && b !== null) {
        var diff = Math.abs(a - b);
        var cls = diff > D.spread.loadPairBadCm ? 'flag-bad' : (diff > D.spread.loadPairWarnCm ? 'flag-warn' : '');
        if (cls) {
          [inc, dec].forEach(function (x) {
            if (!x.classList.contains('flag-bad')) x.classList.add(cls);
            x.title = D.hints.loadPair;
          });
        }
      }
    });

    // depression and depression for 2 kg
    rows.forEach(function (tr, i) {
      var c1 = tr.querySelector('[data-f="dep"]'), c2 = tr.querySelector('[data-f="dep2"]');
      clearFlags(c1); clearFlags(c2);
      c1.textContent = ''; c2.textContent = '';
      if (i > 0 && ym[0] !== null && ym[i] !== null) {
        var d1 = Math.abs(ym[0] - ym[i]);
        c1.textContent = fmt(d1, 4);
        c1.title = '|y0 - y' + i + '| = |' + fmt(ym[0], 4) + ' - ' + fmt(ym[i], 4) + '| = ' + d1;
      } else if (i === 0 && ym[0] !== null) {
        c1.textContent = '0';
      }
      if (i >= 2 && ym[i - 2] !== null && ym[i] !== null) {
        var d2 = Math.abs(ym[i - 2] - ym[i]);
        c2.textContent = fmt(d2, 4);
        c2.title = '|y' + (i - 2) + ' - y' + i + '| = |' + fmt(ym[i - 2], 4) + ' - ' + fmt(ym[i], 4) + '| = ' + d2;
        if (d2 < D.plausible.depression2kg.min || d2 > D.plausible.depression2kg.max) {
          c2.classList.add('flag-bad');
          c2.title = D.hints.outOfRange;
        }
        dep2list.push(d2);
      }
    });

    // the mean readings should lie close to a straight line against load
    var xs = [], ys = [], idx = [];
    ym.forEach(function (v, i) { if (v !== null) { xs.push(loads[i]); ys.push(v); idx.push(i); } });
    var note = el('table31Note');
    note.textContent = '';
    state.slope = null;
    if (xs.length >= 4) {
      var fit = M.linearFit(xs, ys);
      state.slope = Math.abs(fit.slope);
      if (fit.r2 < D.spread.lineR2Min) {
        var worst = 0, wi = 0;
        xs.forEach(function (x, k) {
          var r = Math.abs(ys[k] - (fit.slope * x + fit.intercept));
          if (r > worst) { worst = r; wi = k; }
        });
        var bad = rows[idx[wi]].querySelector('[data-f="mean"]');
        bad.classList.add('flag-warn');
        bad.title = D.hints.notLinear;
        note.textContent = D.hints.notLinear + ' Row ' + (idx[wi] + 1) + ' (load ' + xs[wi] +
          ' kg) is furthest from the line (r\u00b2 = ' + fmt(fit.r2, 4) + ').';
      }
    }

    state.aList = dep2list;
    state.a = dep2list.length ? M.mean(dep2list) : null;
    updateCalc();
  }

  // ---- Result ----
  function updateCalc() {
    var box = el('calcSteps');
    var a = state.a;
    var b = num(el('depGraph').value), l = num(el('barL').value);
    var br = num(el('barB').value), d = num(el('barD').value);
    flagInput(el('depGraph'), b, D.plausible.depression2kg);
    flagInput(el('barL'), l, D.plausible.l);
    flagInput(el('barB'), br, D.plausible.b);
    flagInput(el('barD'), d, D.plausible.d);

    var hint = el('fitHint');
    hint.textContent = state.slope !== null
      ? 'For checking: the best straight line through your Table 3.1 gives ' + fmt(state.slope * D.constants.loadForDepression, 4) +
        ' cm for ' + D.constants.loadForDepression + ' kg. Your value read from the graph should be close to this.'
      : '';

    var missing = [];
    if (a === null) missing.push('Table 3.1 (the last column)');
    if (b === null || b <= 0) missing.push('b from the graph');
    if (l === null || l <= 0) missing.push('l');
    if (br === null || br <= 0) missing.push('the breadth');
    if (d === null || d <= 0) missing.push('the thickness');
    if (missing.length) {
      box.innerHTML = '<p class="muted">Still needed to see the steps: ' + missing.join(', ') + '.</p>';
      return;
    }

    var m = D.constants.loadForDepression, g = D.constants.g, cm = D.constants.cmToM;
    var delta = (a + b) / 2, deltaM = delta * cm;
    var lM = l * cm, bM = br * cm, dM = d * cm;
    var numer = m * g * Math.pow(lM, 3);
    var denom = 4 * bM * Math.pow(dM, 3) * deltaM;
    var Y = numer / denom;
    var pct = M.percentError(Y, STD);
    var lim = D.errorLimits;
    var abPct = Math.abs(a - b) / delta * 100;

    var cls = pct <= lim.goodPercent ? 'good' : (pct <= lim.warnPercent ? 'warn' : 'bad');
    var msg = cls === 'good' ? 'Good result: the error is within ' + lim.goodPercent + '%.' :
              cls === 'warn' ? 'Questionable: the error is above ' + lim.goodPercent + '% but within ' + lim.warnPercent + '%.' :
              'This result may be incorrect: the error is above ' + lim.warnPercent + '%.';
    var extra = '';
    var abNote = abPct > D.spread.aVersusBWarnPercent
      ? '<p>' + D.hints.aVersusB + ' (a = ' + fmt(a, 4) + ' cm, b = ' + fmt(b, 4) + ' cm, difference ' + fmt(abPct, 1) + '%.)</p>' : '';
    if (cls !== 'good') extra += '<p>' + D.hints.highError + '</p>' + abNote;
    else if (abNote) { cls = 'warn'; msg = 'The result is close, but a and b disagree.'; extra += abNote; }

    var aSum = state.aList.map(function (v) { return fmt(v, 4); }).join(' + ');
    box.innerHTML =
      '<div class="step"><p><strong>Step 1.</strong> Mean depression for ' + m + ' kg from the table, <em>a</em></p>' +
      '<p class="formula"><em>a</em> = ' + frac('sum of the values in the last column of Table 3.1', 'number of values') + '</p>' +
      '<p>= ' + frac(aSum, state.aList.length) + '</p>' +
      '<p class="result"><em>a</em> = ' + fmt(a, 4) + ' cm</p></div>' +

      '<div class="step"><p><strong>Step 2.</strong> Mean of the means for ' + m + ' kg</p>' +
      '<p class="formula">&delta; = ' + frac('<em>a</em> + <em>b</em>', '2') + '</p>' +
      '<p>= ' + frac(fmt(a, 4) + ' + ' + fmt(b, 4), '2') + '</p>' +
      '<p class="result">&delta; = ' + fmt(delta, 4) + ' cm = ' + fmt(deltaM, 6) + ' m</p></div>' +

      '<div class="step"><p><strong>Step 3.</strong> Lengths in metres (1 cm = 0.01 m)</p>' +
      '<p><em>l</em> = ' + fmt(l, 2) + ' cm = ' + fmt(lM, 4) + ' m &nbsp; &middot; &nbsp; ' +
      '<em>b</em> = ' + fmt(br, 3) + ' cm = ' + fmt(bM, 5) + ' m &nbsp; &middot; &nbsp; ' +
      '<em>d</em> = ' + fmt(d, 3) + ' cm = ' + fmt(dM, 5) + ' m</p></div>' +

      '<div class="step"><p><strong>Step 4.</strong> Young&rsquo;s modulus</p>' +
      '<p class="formula"><em>Y</em> = ' + frac('<em>mgl</em><sup>3</sup>', '4<em>bd</em><sup>3</sup>&delta;') + '</p>' +
      '<p>= ' + frac(m + ' &times; ' + g + ' &times; (' + fmt(lM, 4) + ')<sup>3</sup>',
        '4 &times; ' + fmt(bM, 5) + ' &times; (' + fmt(dM, 5) + ')<sup>3</sup> &times; ' + fmt(deltaM, 6)) + '</p>' +
      '<p>= ' + frac(fmt(numer, 4), sci(denom, 3)) + '</p>' +
      '<p class="result"><em>Y</em> = ' + sci(Y, 3) + ' N/m<sup>2</sup></p></div>' +

      '<div class="step"><p><strong>Step 5.</strong> Percentage error</p>' +
      '<p class="formula">% error = ' + frac('|<em>Y</em> &minus; ' + sci(STD, 0) + '|', sci(STD, 0)) + ' &times; 100</p>' +
      '<p>= ' + frac('|' + sci(Y, 3) + ' &minus; ' + sci(STD, 0) + '|', sci(STD, 0)) + ' &times; 100</p>' +
      '<p class="result">% error = ' + fmt(pct, 2) + ' %</p></div>' +

      '<div class="verdict ' + cls + '"><p><strong>' + msg + '</strong></p>' + extra + '</div>' +
      '<p class="muted">Full precision is used inside the calculation; only the displayed numbers are rounded, so the last digit can differ slightly if you redo it with the rounded values.</p>';
  }

  table.addEventListener('input', updateTable);
  ['depGraph', 'barL', 'barB', 'barD'].forEach(function (id) { el(id).addEventListener('input', updateCalc); });
  updateTable();
})();
