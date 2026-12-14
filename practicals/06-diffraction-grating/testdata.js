/*
 * TEST TOOL for practical 6 (wavelength by plane diffraction grating): "Fill sample readings" and "Clear readings".
 * Numbers are MADE UP from a model: 15000 lines per inch, sodium light 5893 A, sin(theta_n) = n lambda / (a + b),
 * direct readings 90 and 270 degrees, left = direct + theta, right = direct - theta, rounded to 1 arc-minute
 * (V.C. = 1/60 degree) with small fixed scatter. NOT real measurements.
 * Uses shared/js/testtools.js; hidden when shared/js/config.js has showTestTools = false.
 * Remove: delete this file and the TEST TOOLS HOOK line at the end of index.html.
 */
(function () {
  'use strict';
  if (!window.PhysTest || !PhysTest.enabled()) return;
  var T = PhysTest, RAD = Math.PI / 180;
  var LPI = 15000, AB = 2.54 / LPI, LAM = 5893e-8;         // lines per inch, (a + b) in cm, lambda in cm
  var DIRECT = { 1: 90, 2: 270 };                          // direct readings of V1 and V2
  // fixed scatter in arc-minutes for [order][vernier] = [left, right]
  var S = { 11: [1, -1], 12: [-1, 1], 21: [0, 1], 22: [1, 0] };
  function f4(x) { return Math.round(x * 10000) / 10000; }
  function snap(x, extraMin) { return (Math.round(x * 60) + extraMin) / 60; }

  T.mount({
    before: 'observations',
    text: 'fills the vernier constant, lines per inch and all of Table 6.1 (1st and 2nd order, both verniers).',
    fill: function () {
      T.setAll([['inVC', f4(1 / 60)], ['inLPI', LPI]]);
      [1, 2].forEach(function (n) {
        var th = Math.asin(n * LAM / AB) / RAD;
        [1, 2].forEach(function (v) {
          var key = n * 10 + v, d = DIRECT[v], s = S[key];
          T.set('t' + n + v + 'D', f4(d));
          T.set('t' + n + v + 'L', f4(snap(d + th, s[0])));
          T.set('t' + n + v + 'R', f4(snap(d - th, s[1])));
        });
      });
    },
    clear: function () {
      T.setAll([['inVC', ''], ['inLPI', '']]);
      [1, 2].forEach(function (n) {
        [1, 2].forEach(function (v) {
          ['L', 'D', 'R'].forEach(function (c) { T.set('t' + n + v + c, ''); });
        });
      });
    }
  });
})();
