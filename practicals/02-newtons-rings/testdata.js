
/*
 * TEST TOOL for practical 2 (Newton's rings): "Fill sample readings" and "Clear readings".
 * The numbers are MADE UP from a model (R = 190 cm, lambda = 5893 A, ring n has D^2 = 4 R lambda n)
 * with small fixed scatter. They are NOT real measurements: never copy them into a lab file.
 * Uses the shared bar (shared/js/testtools.js, PhysTest.mount), the same as practicals 1 and 3 to 8.
 * Hidden when shared/js/config.js has showTestTools = false.
 * Loaded by the TEST TOOLS HOOK at the end of data.js (config.js, testtools.js, then this file).
 * To remove completely: delete this file and the hook block at the end of data.js (see README, "Test tools").
 */
(function () {
  'use strict';
  if (!window.PhysTest) return;

  var R = 190, lamCm = 5893e-8;
  // small fixed scatter (cm) for the four readings of each ring: l1, r1, r2, l2
  var scatter = {
    20: [0.002, -0.001, -0.002, 0.003],
    16: [-0.001, 0.002, 0.001, -0.002],
    12: [0.001, -0.002, 0.002, 0.001],
    8:  [-0.002, 0.001, -0.001, 0.002],
    4:  [0.002, 0.001, -0.002, -0.001]
  };
  function r3(x) { return Math.round(x * 1000) / 1000; }
  function sample() {
    var out = {};
    [20, 16, 12, 8, 4].forEach(function (n) {
      var half = Math.sqrt(4 * R * lamCm * n) / 2, s = scatter[n];
      out[n] = {
        l1: r3(3.700 + half + s[0]), r1: r3(3.700 - half + s[1]),   // pass 1: centre near 3.700 cm
        r2: r3(3.702 - half + s[2]), l2: r3(3.702 + half + s[3])    // pass 2: centre near 3.702 cm
      };
    });
    return out;
  }

  var set = window.PhysTest.set;

  function init() {
    var table = document.getElementById('table21');
    if (!table) return;

    window.PhysTest.mount({
      before: 'observations',   // the bar goes above the Observations card, the same place on every page
      text: 'Fills the least count, Table 2.1 and R so you can try the page.',
      fill: function () {
        var data = sample();
        set('lcM', 0.05);
        set('lcN', 50);
        [20, 16, 12, 8, 4].forEach(function (n) {
          var tr = table.querySelector('tr[data-ring="' + n + '"]');
          ['l1', 'r1', 'r2', 'l2'].forEach(function (k) {
            set(tr.querySelector('[data-f="' + k + '"]'), data[n][k]);
          });
        });
        set('radiusR', R);
      },
      clear: function () {
        set('lcM', '');
        set('lcN', '');
        Array.prototype.forEach.call(table.querySelectorAll('input[data-f]'), function (el) { set(el, ''); });
        set('radiusR', '');
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
