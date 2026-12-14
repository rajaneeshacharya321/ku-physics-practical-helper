/*
 * Practical 5: coefficient of viscosity of water by the capillary tube method, eta = pi h rho g r^4 / (8 L V).
 * All ranges and limits are PROVISIONAL guesses, to be tuned after real runs.
 * The manual gives no exact standard value, only "approx. value of eta for water is 0.01 Poise",
 * so the error limits are wide (eta of water also depends on the temperature).
 * Exposes window.PracticalData (and module.exports for Node tests).
 */
(function (root) {
  'use strict';
  var data = {
    id: '05-viscosity-capillary',
    constants: {
      approxEtaPoise: 0.01,               // printed in the manual as "approx."
      waterDensity: 1,                    // g/cc, default of the input on the page (not printed in the manual)
      gravityCgs: 980                     // cm/s^2, default of the input on the page (not printed in the manual)
    },
    heights: 4,                           // height differences h in Table 5.2, two observations each
    plausible: {                          // PROVISIONAL
      h:         { min: 0.5,   max: 3 },        // cm, printed in procedure 2
      capLength: { min: 5,     max: 150 },      // length of the capillary tube, cm
      radius:    { min: 0.005, max: 0.3 },      // cm
      volume:    { min: 1,     max: 200 },      // volume collected, cc (the manual says about 50 cc)
      time:      { min: 5,     max: 3600 },     // s
      eta:       { min: 0.003, max: 0.03 }      // Poise
    },
    spread: {
      diameterWarnPercent: 5,               // each diameter against the mean (Table 5.1)
      flowPairWarnPercent: 5,               // the two V at one h
      etaDeviationWarnPercent: 20           // eta at one h against the mean of all
    },
    errorLimits: { goodPercent: 10, warnPercent: 25 },   // wide on purpose, see the note above
    hints: {
      outOfRange: 'This value looks outside the usual range. Check the reading and its unit (cc for the volume, s for the time).',
      capLength: 'The length of the capillary tube looks outside the usual range (about 5 to 150 cm). Check it and that it is in cm.',
      radius: 'The radius looks outside the usual range (about 0.005 to 0.3 cm). Check the microscope readings a, b, c, d and that they are in cm.',
      etaRange: 'This value of eta is far from the usual range for water (about 0.003 to 0.03 Poise). Check r, L, h and the flow rate V of this pair.',
      etaDeviation: 'Check the volume, the time and h of this pair first.',
      temperature: 'The viscosity of water depends on the temperature (about 0.010 Poise at 20 C and lower when warmer), so a small difference from 0.01 can be real.',
      highError: 'r enters as r to the power 4, so a small error in r gives a large error in eta: re-check the microscope readings first. Then check L, the height difference h (read at the same moment as the collection), the collected volume and the timing, and that no air bubble was trapped.'
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = data;
  else root.PracticalData = data;
})(typeof window !== 'undefined' ? window : this);
