/*
 * TEST TOOL for practical 4 (refractive index of sugar solution): "Fill sample readings" and "Clear readings".
 * Numbers are MADE UP from a model: A = 60 degrees, mu = 1.333, 1.3997, 1.3639, 1.3478, 1.3403 for
 * 0, 40, 20, 10, 5 % (typical values for sodium light), Dm = 2 asin(mu sin(A/2)) - A, direct readings
 * 120.5 and 300.5 degrees, readings rounded to 1 arc-minute (V.C. = 1/60 degree) with small fixed scatter.
 * NOT real measurements. Uses shared/js/testtools.js; hidden when shared/js/config.js has showTestTools = false.
 * Remove: delete this file and the TEST TOOLS HOOK line at the end of index.html.
 */
(function () {
  'use strict';
  if (!window.PhysTest || !PhysTest.enabled()) return;
  var T = PhysTest, RAD = Math.PI / 180;
  var MU = [1.333, 1.3997, 1.3639, 1.3478, 1.3403];          // rows 0, 40, 20, 10, 5 %
  var dDir1 = [0, 1, -1, 0, 1], dDir2 = [0, -1, 1, 0, 0];   // scatter of the direct readings, in arc-minutes
  var sMin1 = [0, 1, -1, 1, 0], sMin2 = [1, 0, -1, 0, -1];  // scatter of the min. dev. readings, in arc-minutes
  function snap(x, extraMin) { return (Math.round(x * 60) + extraMin) / 60; }
  function f4(x) { return Math.round(x * 10000) / 10000; }
  function wrap(x) { return ((x % 360) + 360) % 360; }

  T.mount({
    before: 'observations',
    text: 'fills the vernier constant, temperature and all of Table 4.1 (5 concentrations, both verniers).',
    fill: function () {
      T.setAll([['inVC', f4(1 / 60)], ['inTemp', 27]]);
      for (var i = 0; i < MU.length; i++) {
        var Dm = 2 * Math.asin(MU[i] * Math.sin(30 * RAD)) / RAD - 60;
        var dir1 = snap(120.5, dDir1[i]), dir2 = snap(300.5, dDir2[i]);
        T.set('b1_' + i, f4(dir1));
        T.set('b2_' + i, f4(dir2));
        T.set('a1_' + i, f4(wrap(snap(dir1 + Dm, sMin1[i]))));
        T.set('a2_' + i, f4(wrap(snap(dir2 + Dm, sMin2[i]))));
      }
    },
    clear: function () {
      T.setAll([['inVC', ''], ['inTemp', '']]);
      for (var i = 0; i < MU.length; i++) {
        T.setAll([['a1_' + i, ''], ['b1_' + i, ''], ['a2_' + i, ''], ['b2_' + i, '']]);
      }
    }
  });
})();
