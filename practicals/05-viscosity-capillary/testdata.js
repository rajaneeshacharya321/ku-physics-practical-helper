/*
 * TEST TOOL for practical 5 (viscosity of water, capillary tube): "Fill sample readings" and "Clear readings".
 * Numbers are MADE UP from a model: L = 30 cm, capillary diameter 0.111 cm (r = 0.0555 cm), water with
 * eta = 0.01 Poise, rho = 1 g/cc, g = 980 cm/s^2, so V = pi h rho g r^4 / (8 L eta) = 0.012172 h cc/s.
 * 10 cc is collected for each run and the time is worked out from V (rounded to 0.1 s, scatter of 0.2%).
 * NOT real measurements. Uses shared/js/testtools.js; hidden when shared/js/config.js has showTestTools = false.
 * Remove: delete this file and the TEST TOOLS HOOK line at the end of index.html.
 */
(function () {
  'use strict';
  if (!window.PhysTest || !PhysTest.enabled()) return;
  var T = PhysTest;
  var H = [0.8, 1.4, 2.0, 2.6];                 // height differences, cm (the manual says 0.5 to 3 cm)
  var K = Math.PI * 1 * 980 * Math.pow(0.0555, 4) / (8 * 30) / 0.01;   // V = K h
  var V0 = 10;                                  // cc collected in each run
  var scatter = [1.002, 0.998];                 // fixed scatter of the two runs at one h

  T.mount({
    before: 'observations',
    text: 'fills <em>L</em>, the least count, Table 5.1 (both observations) and Table 5.2 (all 8 runs).',
    fill: function () {
      T.setAll([['inL', 30], ['inM', 0.05], ['inN', 50],
        ['t1a', 2.450], ['t1b', 2.561], ['t1c', 3.120], ['t1d', 3.231],
        ['t2a', 2.452], ['t2b', 2.563], ['t2c', 3.119], ['t2d', 3.230]]);
      H.forEach(function (h, p) {
        T.set('h' + (p + 1), h);
        [0, 1].forEach(function (k) {
          var i = 2 * p + 1 + k;
          T.set('v0_' + i, V0);
          T.set('t_' + i, Math.round(V0 / (K * h) * scatter[k] * 10) / 10);
        });
      });
    },
    clear: function () {
      T.setAll([['inL', ''], ['inM', ''], ['inN', ''],
        ['t1a', ''], ['t1b', ''], ['t1c', ''], ['t1d', ''], ['t2a', ''], ['t2b', ''], ['t2c', ''], ['t2d', '']]);
      for (var p = 1; p <= 4; p++) { T.set('h' + p, ''); }
      for (var i = 1; i <= 8; i++) { T.set('v0_' + i, ''); T.set('t_' + i, ''); }
    }
  });
})();
