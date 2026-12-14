/*
 * TEST TOOL for practical 8 (specific rotation, Laurent half-shade polarimeter): "Fill sample readings" and "Clear readings".
 * Numbers are MADE UP from a model: S = 66.67 deg dm^-1 gm^-1 cc, tube L = 20 cm (2 dm), zero readings 10.0 and
 * 190.0 degrees, rotation = S L C for C = 0.20, 0.10, 0.05, 0.025 gm/cc, scale readings rounded to 0.05 degree
 * (V.C. = M/N = 0.5/10) with small fixed scatter between the verniers. NOT real measurements.
 * Uses shared/js/testtools.js; hidden when shared/js/config.js has showTestTools = false.
 * Remove: delete this file and the TEST TOOLS HOOK line at the end of index.html.
 */
(function () {
  'use strict';
  if (!window.PhysTest || !PhysTest.enabled()) return;
  var T = PhysTest;
  var S = 66.67, LDM = 2, ZERO1 = 10.0, ZERO2 = 190.0;
  var CONC = [0, 20, 10, 5, 2.5];                    // % in the order of Table 8.1
  var sc2 = [0, 0.05, -0.05, 0.05, 0];               // fixed scatter of vernier 2 against vernier 1 (degrees)
  function snap(x) { return Math.round(x / 0.05) * 0.05; }
  function f2(x) { return Math.round(x * 100) / 100; }

  T.mount({
    before: 'observations',
    text: 'fills temperature, <em>L</em>, mass of sugar, the least count and all 5 rows of Table 8.1 (zero reading and 4 solutions).',
    fill: function () {
      T.setAll([['inTemp', 27], ['inL', 20], ['inMass', 20], ['inM', 0.5], ['inN', 10]]);
      CONC.forEach(function (c, idx) {
        var i = idx + 1, rot = S * LDM * (c / 100);
        T.set('s1_' + i, f2(snap(ZERO1 + rot)));
        T.set('s2_' + i, f2(snap(ZERO2 + rot + sc2[idx])));
      });
    },
    clear: function () {
      T.setAll([['inTemp', ''], ['inL', ''], ['inMass', ''], ['inM', ''], ['inN', '']]);
      for (var i = 1; i <= CONC.length; i++) { T.set('s1_' + i, ''); T.set('s2_' + i, ''); }
    }
  });
})();
