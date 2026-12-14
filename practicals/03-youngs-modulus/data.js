/*
 * Practical 3: Young's modulus of a rectangular bar by bending (PHYS 101, Kathmandu University)
 * Constants, standard values, plausible ranges and error limits.
 * Loaded as a <script> (window.PracticalData) and also usable in Node.
 *
 * Values marked PROVISIONAL are first guesses. Adjust them after real runs
 * and once the owner confirms the limits (see README, Open decisions).
 */
(function (root) {
  "use strict";

  var data = {
    id: "03-youngs-modulus",
    number: 3,
    title: "Measurement of the Young's modulus of a rectangular bar by bending",

    // Formula used on the page: Y = m g l^3 / (4 b d^3 delta)   (manual eq. 3.2)
    // Readings are taken in cm; convert to m before using the formula so Y is in N/m^2 (Pa).
    constants: {
      standardY: 2e11,          // N/m^2 (Pa), from the manual
      standardYUnit: "N/m^2",
      g: 9.8,                   // m/s^2, from the manual
      loadForDepression: 2,     // kg: the manual finds the depression for 2 kg (m = 2 kg)
      cmToM: 0.01
    },

    // Table 3.1: 9 observations (loads 0 to 8 kg in 1 kg steps, as in the owner's lab file).
    // Per row the student enters the microscope reading with the load increasing and
    // decreasing (cm). The page works out:
    //   mean reading y_i = (increasing + decreasing) / 2
    //   depression_i     = y_0 - y_i
    //   depression for 2 kg, row i = y_(i-2) - y_i   (i >= 2), from the readings 2 kg apart
    table31: {
      rows: 9,
      loadsKg: [0, 1, 2, 3, 4, 5, 6, 7, 8],
      fields: ["increasing", "decreasing"],
      unit: "cm"
    },

    // Plausible ranges, used to flag a single reading as too high or too low.
    // PROVISIONAL.
    plausible: {
      microscope: { min: 0,    max: 12,  unit: "cm" },  // travelling microscope vertical scale
      depression2kg: { min: 0.02, max: 1.0, unit: "cm" }, // depression for 2 kg
      l: { min: 40,  max: 110, unit: "cm" },            // distance between the knife-edges
      b: { min: 0.5, max: 5,   unit: "cm" },            // breadth of the bar
      d: { min: 0.05, max: 1.5, unit: "cm" },           // thickness of the bar
      Y: { min: 0.5e11, max: 3.5e11, unit: "N/m^2" }    // iron about 2e11, brass about 1e11
    },

    // Spread checks. PROVISIONAL.
    spread: {
      // Increasing and decreasing readings for the same load should agree.
      loadPairWarnCm: 0.005,    // above this difference: "questionable"
      loadPairBadCm: 0.02,      // above this difference: "probably wrong", re-read
      // The depression should grow steadily with load: y should move in one direction
      // and the mean readings should lie close to a straight line (r^2 at least this).
      lineR2Min: 0.99,
      // Depression for 2 kg from the table (a) and from the graph (b) should agree.
      aVersusBWarnPercent: 5,
      aVersusBBadPercent: 12
    },

    // Limits on the final percentage error of Y against 2e11 N/m^2.
    // PROVISIONAL: owner to confirm.
    errorLimits: {
      goodPercent: 5,    // at or below: good
      warnPercent: 10    // above good up to this: questionable; above this: probably wrong
    },

    // Hints shown with the verdict.
    hints: {
      loadPair: "The increasing and decreasing readings for this load differ too much. Read the microscope again.",
      outOfRange: "This reading is outside the usual range. Check the unit and the reading.",
      notLinear: "The depression is not growing in a straight line with the load. Check the reading that sits off the line.",
      aVersusB: "The depression from the table and from the graph do not agree. Check the table differences and the graph line.",
      highError: "The error is high. Check that the load was placed without disturbing the bar, the knife-edges are equally far from the centre, and b, d and l are measured correctly (d counts cubed)."
    }
  };

  root.PracticalData = data;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = data;
  }
})(typeof window !== "undefined" ? window : globalThis);
