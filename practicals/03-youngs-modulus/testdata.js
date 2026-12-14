/*
 * TEST TOOL for practical 3 (Young's modulus by bending): "Fill sample readings" and "Clear readings".
 * Numbers are MADE UP from a model (steel-like bar, Y = 2e11 N/m^2, l = 100 cm, b = 2.5 cm, d = 0.5 cm,
 * so the depression is 0.392 cm per kg) plus small fixed scatter. NOT real measurements.
 * Uses shared/js/testtools.js; hidden when shared/js/config.js has showTestTools = false.
 * Remove: delete this file and the TEST TOOLS HOOK line at the end of index.html.
 */
(function () {
  'use strict';
  if (!window.PhysTest || !PhysTest.enabled()) return;
  var T = PhysTest;
  var y0 = 5.000, perKg = 0.392;                       // microscope reading at 0 kg (cm) and depression per kg (cm)
  var sInc = [0, 0.002, -0.001, 0.002, -0.002, 0.001, -0.001, 0.002, -0.001];   // fixed scatter, load increasing (cm)
  var sDec = [0.001, -0.001, 0.001, -0.001, 0.001, -0.002, 0.001, -0.001, 0.001]; // fixed scatter, load decreasing (cm)
  function r3(x) { return Math.round(x * 1000) / 1000; }

  function rows() { return document.querySelectorAll('#table31 tr[data-i]'); }
  function cell(tr, f) { return tr.querySelector('input[data-f="' + f + '"]'); }

  T.mount({
    before: 'observations',
    text: 'fills the least counts, Table 3.1 (all 9 loads, both columns), <em>l</em>, <em>b</em> and <em>d</em>.',
    fill: function () {
      T.setAll([['lcMeter', 0.1], ['vcCall', 0.01], ['mcM', 0.05], ['mcN', 50]]);
      Array.prototype.forEach.call(rows(), function (tr, i) {
        var y = y0 - perKg * i;
        T.set(cell(tr, 'load'), i);
        T.set(cell(tr, 'inc'), r3(y + (sInc[i] || 0)));
        T.set(cell(tr, 'dec'), r3(y + (sDec[i] || 0)));
      });
      T.setAll([['inL', 100], ['inB', 2.5], ['inD', 0.5]]);
    },
    clear: function () {
      T.setAll([['lcMeter', ''], ['vcCall', ''], ['mcM', ''], ['mcN', ''], ['inL', ''], ['inB', ''], ['inD', '']]);
      Array.prototype.forEach.call(rows(), function (tr, i) {
        T.set(cell(tr, 'load'), i);        // loads go back to 0 to 8 kg
        T.set(cell(tr, 'inc'), '');
        T.set(cell(tr, 'dec'), '');
      });
    }
  });
})();
