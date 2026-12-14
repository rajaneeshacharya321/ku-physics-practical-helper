/*
 * Practical 6: wavelength of light (sodium) by a plane diffraction grating, eq. 6.1 (a + b) sin(theta_n) = n lambda.
 * All ranges and limits are PROVISIONAL guesses, to be tuned after real runs.
 * Exposes window.PracticalData (and module.exports for Node tests).
 */
(function (root) {
  'use strict';
  var data = {
    id: '06-diffraction-grating',
    constants: {
      standardLambdaAngstrom: 5893,       // sodium light, printed in the manual
      angstromInCm: 1e-8,                 // 1 angstrom = 1e-8 cm = 1e-10 m
      cmPerInch: 2.54                     // printed in the manual
    },
    orders: [1, 2],                       // 1st and 2nd order, manual order
    plausible: {                          // PROVISIONAL
      reading:       { min: 0,     max: 360 },     // telescope reading, degrees
      angle:         { min: 2,     max: 85 },      // one angle of diffraction, degrees
      linesPerInch:  { min: 2000,  max: 40000 },   // typical lab gratings are about 15000
      lambdaCm:      { min: 4e-5,  max: 8e-5 }     // cm, visible light
    },
    spread: {
      leftRightWarnDeg: 0.5,              // angle on the left against the right of one vernier
      leftRightBadDeg: 2,
      vernierWarnDeg: 0.3,                // V1 against V2 for the same side
      vernierBadDeg: 1,
      lambdaPairWarnPercent: 3,           // lambda1 against lambda2
      lambdaPairBadPercent: 8
    },
    errorLimits: { goodPercent: 3, warnPercent: 6 },
    hints: {
      outOfRange: 'This value looks outside the usual range. Check the reading (degrees) and that it is in the right column.',
      leftRight: 'The angle on the left and on the right should be nearly equal. If not, the grating is probably not normal to the incident light (procedure C, steps 1 and 2), or the direct reading was not taken carefully.',
      vernier: 'The two verniers should give nearly the same angle. Re-check the readings of V1 and V2, and whether one of them passed 0 or 360 degrees.',
      lambdaPair: 'The wavelength from the 1st and from the 2nd order should agree. Check the order that looks different: the cross-wire on the centre of the image, and the left, direct and right readings.',
      highError: 'Check the lines per inch printed on the grating, the direct reading, and that the cross-wire was on the centre of the same (yellow) line each time. Also check that the grating is normal to the light and the ruled surface faces the telescope.'
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = data;
  else root.PracticalData = data;
})(typeof window !== 'undefined' ? window : this);
