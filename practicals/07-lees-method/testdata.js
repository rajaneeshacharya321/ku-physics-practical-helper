/*
 * TEST TOOL for practical 7 (thermal conductivity, Lee's method): "Fill sample readings" and "Clear readings".
 * Numbers are MADE UP from a model: M = 860 gm, s = 0.093 cal/gm C, D = 9 cm, d = 0.3 cm, theta1 = 97.5 C,
 * theta2 = 70 C, room 30 C, Newton cooling T = 30 + 50 exp(-k t) from 80 C with k chosen so that the rate of
 * cooling at theta2 is 0.0219 C/s, which gives K = 3.0e-4 CGS. All 52 rows of Table 7.1 are filled (every 20 s,
 * temperatures rounded to 0.1 C). NOT real measurements.
 * Uses shared/js/testtools.js; hidden when shared/js/config.js has showTestTools = false.
 * Remove: delete this file and the TEST TOOLS HOOK line at the end of index.html.
 */
(function () {
  'use strict';
  if (!window.PhysTest || !PhysTest.enabled()) return;
  var T = PhysTest;
  var ROOM = 30, T0 = 80, TH2 = 70, RATE = 0.0219, DT = 20, NOBS = 52;
  var k = RATE / (TH2 - ROOM);                      // 1/s, so that dT/dt at theta2 equals RATE

  T.mount({
    before: 'observations',
    text: 'fills <em>M</em>, <em>s</em>, <em>D</em>, <em>d</em>, &theta;<sub>1</sub>, &theta;<sub>2</sub>, all 52 rows of Table 7.1 and the rate of cooling.',
    fill: function () {
      T.setAll([['inM', 860], ['inS', 0.093], ['inD', 9], ['ind', 0.3], ['inT1', 97.5], ['inT2', TH2]]);
      for (var n = 1; n <= NOBS; n++) {
        var t = (n - 1) * DT;
        T.set('tt' + n, t);
        T.set('tT' + n, Math.round((ROOM + (T0 - ROOM) * Math.exp(-k * t)) * 10) / 10);
      }
      T.set('inRate', RATE);
    },
    clear: function () {
      T.setAll([['inM', 860], ['inS', 0.093], ['inD', ''], ['ind', ''], ['inT1', ''], ['inT2', ''], ['inRate', '']]);
      for (var n = 1; n <= NOBS; n++) { T.set('tt' + n, ''); T.set('tT' + n, ''); }
    }
  });
})();
