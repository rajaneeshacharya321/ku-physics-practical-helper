/*
 * KU Physics Practical Helper - shared maths library
 * Full precision inside; round only for display (formatFixed / formatSig).
 * Works as a plain <script> (window.PhysMaths) and in Node (module.exports).
 */
(function (root) {
  'use strict';

  function need(a, min, name) {
    if (!Array.isArray(a) || a.length < min) {
      throw new Error(name + ': needs at least ' + min + ' value(s)');
    }
  }

  function sum(a) {
    var s = 0;
    for (var i = 0; i < a.length; i++) s += a[i];
    return s;
  }

  function mean(a) {
    need(a, 1, 'mean');
    return sum(a) / a.length;
  }

  // Sample standard deviation (divides by n - 1).
  function stdDev(a) {
    need(a, 2, 'stdDev');
    var m = mean(a), s = 0;
    for (var i = 0; i < a.length; i++) s += (a[i] - m) * (a[i] - m);
    return Math.sqrt(s / (a.length - 1));
  }

  // Standard error of the mean = stdDev / sqrt(n).
  function stdErrorMean(a) {
    return stdDev(a) / Math.sqrt(a.length);
  }

  // |measured - standard| / |standard| x 100
  function percentError(measured, standard) {
    if (standard === 0) throw new Error('percentError: standard value is 0');
    return Math.abs(measured - standard) / Math.abs(standard) * 100;
  }

  // ---- Display rounding (returns strings; never feed these back into maths) ----
  function formatFixed(x, decimals) {
    return Number(x).toFixed(decimals);
  }

  // Scientific notation as plain text with real superscripts: 3.12 x 10^-4 shown as "3.12 × 10⁻⁴".
  // Works in textContent, innerHTML and title (hover) text. Never gives the "3.12e-4" form.
  var SUP = { '0': '\u2070', '1': '\u00b9', '2': '\u00b2', '3': '\u00b3', '4': '\u2074', '5': '\u2075',
              '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079', '-': '\u207b' };
  function sciText(x, digits) {
    x = Number(x);
    if (!isFinite(x)) return String(x);
    var p = x.toExponential(digits === undefined ? 3 : digits).split('e');
    var exp = String(parseInt(p[1], 10)).split('').map(function (c) { return SUP[c] || c; }).join('');
    return p[0] + ' \u00d7 10' + exp;
  }

  // Any number as display text, without the "e" form: ordinary digits for modest sizes,
  // "a × 10ⁿ" for very small or very large ones.
  function plain(x) {
    x = Number(x);
    if (!isFinite(x) || x === 0) return String(x);
    var s = String(x);
    if (s.indexOf('e') === -1) return s;
    return sciText(x, Math.min(Math.max(s.split('e')[0].replace(/[-.]/g, '').length - 1, 1), 6));
  }

  function formatSig(x, sig) {
    if (x === 0) return (0).toFixed(Math.max(sig - 1, 0));
    var s = Number(x).toPrecision(sig);
    if (s.indexOf('e') === -1) return s;
    var n = Number(s);                      // e.g. "1.20e+3" -> 1200
    var t = String(n);
    if (t.indexOf('e') === -1) return t;    // modest value: plain digits
    return sciText(n, sig - 1);             // very small or very large: 1.20 × 10⁻⁷
  }

  // ---- Error propagation (absolute uncertainties in, absolute out) ----
  // For z = a + b or a - b
  function errSumDiff(errs) {
    var s = 0;
    for (var i = 0; i < errs.length; i++) s += errs[i] * errs[i];
    return Math.sqrt(s);
  }

  // For z = a x b / c ...: items are {value, err}; returns relative error of z
  function relErrProductQuotient(items) {
    var s = 0;
    for (var i = 0; i < items.length; i++) {
      var r = items[i].err / items[i].value;
      s += r * r;
    }
    return Math.sqrt(s);
  }

  // For z = a^n : relative error = |n| x (da / a)
  function relErrPower(value, err, n) {
    return Math.abs(n) * Math.abs(err / value);
  }

  // ---- Straight-line least squares: y = slope x + intercept ----
  function linearFit(xs, ys) {
    need(xs, 2, 'linearFit');
    if (xs.length !== ys.length) throw new Error('linearFit: x and y lengths differ');
    var n = xs.length, sx = sum(xs), sy = sum(ys), sxx = 0, sxy = 0, i;
    for (i = 0; i < n; i++) { sxx += xs[i] * xs[i]; sxy += xs[i] * ys[i]; }
    var denom = n * sxx - sx * sx;
    if (denom === 0) throw new Error('linearFit: all x values are equal');
    var slope = (n * sxy - sx * sy) / denom;
    var intercept = (sy - slope * sx) / n;
    var my = sy / n, ssRes = 0, ssTot = 0;
    for (i = 0; i < n; i++) {
      var r = ys[i] - (slope * xs[i] + intercept);
      ssRes += r * r;
      ssTot += (ys[i] - my) * (ys[i] - my);
    }
    var out = {
      slope: slope, intercept: intercept,
      r2: ssTot === 0 ? 1 : 1 - ssRes / ssTot,
      slopeErr: null, interceptErr: null
    };
    if (n > 2) {
      var s2 = ssRes / (n - 2);
      out.slopeErr = Math.sqrt(s2 * n / denom);
      out.interceptErr = Math.sqrt(s2 * sxx / denom);
    }
    return out;
  }

  var api = {
    sum: sum, mean: mean, stdDev: stdDev, stdErrorMean: stdErrorMean,
    percentError: percentError, formatFixed: formatFixed, formatSig: formatSig,
    sciText: sciText, plain: plain,
    errSumDiff: errSumDiff, relErrProductQuotient: relErrProductQuotient,
    relErrPower: relErrPower, linearFit: linearFit
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PhysMaths = api;
})(typeof window !== 'undefined' ? window : this);
