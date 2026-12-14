
/*
 * Practical 2: wavelength of sodium light, Newton's rings.
 * All ranges and limits are PROVISIONAL guesses, to be tuned after real runs.
 * Exposes window.PracticalData (and module.exports for Node tests).
 */
(function (root) {
  'use strict';
  var data = {
    id: '02-newtons-rings',
    constants: {
      standardLambdaAngstrom: 5893,       // sodium light
      angstromInCm: 1e-8,                 // 1 angstrom = 1e-8 cm = 1e-10 m
      standardLambdaCm: 5893 * 1e-8       // = 5.893e-5 cm
    },
    rings: [20, 16, 12, 8, 4],            // ring numbers read, in manual order
    pairs: [                              // lambda1, lambda2, lambda3
      { n: 20, m: 12 },
      { n: 16, m: 8 },
      { n: 12, m: 4 }
    ],
    plausible: {                          // PROVISIONAL
      reading:    { min: 0,      max: 10 },      // microscope reading, cm
      diameter:   { min: 0.05,   max: 2.0 },     // ring diameter, cm
      radius:     { min: 20,     max: 500 },     // R of the lens, cm
      lambdaCm:   { min: 3e-5,   max: 9e-5 },    // cm
      leastCountM:{ min: 0.01,   max: 1 },       // main scale least count, cm
      leastCountN:{ min: 10,     max: 1000 }     // circular scale divisions
    },
    spread: { dPairWarnPercent: 3, dPairBadPercent: 8 },   // d1 against d2
    linearity: { minR2: 0.995 },                           // D^2 against ring number
    errorLimits: { goodPercent: 3, warnPercent: 6 },
    hints: {
      outOfRange: 'This value looks outside the usual range. Check the reading and its unit (cm).',
      dPair: 'd1 and d2 should be nearly equal. Re-check the cross-wire on the middle of the same ring in both passes.',
      order: 'Ring diameters must get larger with the ring number (D20 > D16 > D12 > D8 > D4). Check this ring and its neighbour.',
      linearity: 'D squared should grow in proportion to the ring number, so the points should lie on a straight line.',
      highError: 'Check R (use the value given in the lab), the cross-wire position on each ring (tangential, middle of the dark ring), and that left and right readings are in the right columns.'
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = data;
  else root.PracticalData = data;
})(typeof window !== 'undefined' ? window : this);

/* TEST TOOLS HOOK (remove this block when the test tools are deleted, see README "Test tools").
   Loads the shared on/off switch and the "Fill sample readings" bar while the page is loading. */
if (typeof document !== 'undefined' && document.write) {
  document.write('<script src="../../shared/js/config.js"><\/script><script src="../../shared/js/testtools.js"><\/script><script src="testdata.js"><\/script>');
}
