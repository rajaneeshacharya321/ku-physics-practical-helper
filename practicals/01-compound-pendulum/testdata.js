
/*
 * Practical 1 test mode: fills Table 1.1 with made-up readings from a model compound
 * pendulum (k^2 = 600 cm^2, g = 980 cm/s^2, small fixed scatter) and Table 1.2 with
 * made-up "from the graph" values for two horizontal lines, or clears both.
 * Only for trying the page out; these are not real measurements.
 *
 * Uses the shared bar (shared/js/testtools.js, PhysTest.mount), the same as practicals 2 to 8,
 * and obeys the one switch in shared/js/config.js (PHYS_CONFIG.showTestTools).
 * index.html loads config.js and testtools.js before this file.
 */
(function () {
  'use strict';
  if (!window.PhysTest) return;

  var G = 980, K2 = 600, N = 20;
  var DIST = {
    A: [48.7, 42.7, 38.7, 35.2, 30.8, 25.7, 20.8, 16.8, 12.8, 10.7, 8.3, 6.9, 5.4],
    B: [48.4, 42.9, 38.4, 35.4, 30.5, 25.4, 20.5, 15.5, 12.5, 10.5, 8.0, 6.7, 5.2]
  };
  var WOBBLE = [0.06, -0.04, 0.03, -0.07, 0.05, -0.02, 0.04, -0.05, 0.02, -0.06, 0.07, -0.03, 0.05];

  // Table 1.2 sample rows. For this model pendulum a horizontal line at time period T
  // cuts the curves so that AD = BE = L = g T^2 / (4 pi^2): T = 1.80 s gives L = 80.4 cm,
  // T = 2.00 s gives L = 99.3 cm. A small fixed difference is added between the two
  // lengths of each row, like a real graph reading.
  var T12 = [
    { l1: 80.9, l2: 79.8, T: 1.80 },
    { l1: 99.8, l2: 98.9, T: 2.00 }
  ];

  var set = window.PhysTest.set;

  function fillSide(tableId, side, shift) {
    document.querySelectorAll('#' + tableId + ' tr[data-row]').forEach(function (tr, i) {
      var d = DIST[side][i];
      if (d === undefined) return;
      var t20 = N * 2 * Math.PI * Math.sqrt((d + K2 / d) / G);
      var w = WOBBLE[(i + shift) % WOBBLE.length];
      set(tr.querySelector('[data-f="time1"]'), (t20 + w).toFixed(2));
      set(tr.querySelector('[data-f="time2"]'), (t20 - w * 0.6).toFixed(2));
      set(tr.querySelector('[data-f="distance"]'), d);
    });
  }

  function fillTable12() {
    document.querySelectorAll('#table12 tr[data-row]').forEach(function (tr, i) {
      var s = T12[i];
      if (!s) return;
      set(tr.querySelector('[data-f="l1"]'), s.l1);
      set(tr.querySelector('[data-f="l2"]'), s.l2);
      set(tr.querySelector('[data-f="T"]'), s.T);
    });
  }

  // the bar goes above the Observations card, the same place on every practical page
  window.PhysTest.mount({
    before: 'observations',
    text: 'Fills Table 1.1 and Table 1.2 so you can try the graph and the calculations.',
    fill: function () {
      fillSide('tableA', 'A', 0);
      fillSide('tableB', 'B', 5);
      fillTable12();
    },
    clear: function () {
      document.querySelectorAll('#tableA input, #tableB input, #table12 input').forEach(function (el) {
        set(el, '');
      });
    }
  });
})();
