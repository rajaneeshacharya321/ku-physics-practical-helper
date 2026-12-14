/*
 * Practical 1: g by compound pendulum (PHYS 101, Kathmandu University)
 * Constants, standard values, plausible ranges and error limits.
 * Loaded as a <script> (window.PracticalData) and also usable in Node.
 *
 * Values marked PROVISIONAL are first guesses. Adjust them after real runs
 * and once the owner confirms the limits (see README, Open decisions).
 */
(function (root) {
  "use strict";

  var data = {
    id: "01-compound-pendulum",
    number: 1,
    title: "Determination of g by a compound pendulum",

    // Formula used on the page: g = 4 * pi^2 * (L / T^2)  (manual eq. 1.4)
    // Units are cm and s, so g comes out in cm/s^2.
    constants: {
      standardG: 980,            // cm/s^2 (9.8 m/s^2), from the manual
      standardGUnit: "cm/s^2",
      oscillations: 20           // oscillations timed per reading
    },

    // Table 1.1: 13 observations (holes), measured on side A and side B.
    // Per row the student enters: time for 20 oscillations (reading 1, reading 2)
    // and the distance of the knife-edge from the C.G. (cm).
    table11: {
      rows: 13,
      sides: ["A", "B"],
      fields: ["time1", "time2", "distance"],
      units: { time: "s", distance: "cm" }
    },

    // Table 1.2: L is read from the T against distance graph (AD, BE, A'D', B'E').
    table12: {
      sets: ["I", "II"],
      lengthsPerSet: ["AD", "BE"],   // set I uses AD and BE, set II uses A'D' and B'E'
      unit: "cm"
    },

    // Plausible ranges, used to flag a single reading as too high or too low.
    // PROVISIONAL: a roughly 1 m bar, T about 1.5 to 2.5 s.
    plausible: {
      time20:   { min: 25, max: 75,  unit: "s" },     // time for 20 oscillations
      distance: { min: 1,  max: 60,  unit: "cm" },    // knife-edge to C.G.
      L:        { min: 40, max: 150, unit: "cm" },    // equivalent simple pendulum length
      T:        { min: 1.2, max: 3.5, unit: "s" },    // time period
      LbyT2:    { min: 15, max: 40,  unit: "cm/s^2" } // L / T^2 (about 24.8 for g = 980)
    },

    // Spread checks between readings of the same quantity.
    // PROVISIONAL.
    spread: {
      // Readings 1 and 2 of the time for 20 oscillations should agree closely.
      timePairWarnPercent: 1.0,   // above this: "questionable", ask to re-time
      timePairBadPercent: 3.0,    // above this: "probably wrong", re-time
      // Two L values (AD vs BE, or set I vs set II) should agree closely.
      lengthPairWarnPercent: 3.0,
      lengthPairBadPercent: 8.0
    },

    // Limits on the final percentage error of g against 980 cm/s^2.
    // PROVISIONAL: owner to confirm.
    errorLimits: {
      goodPercent: 3,    // at or below: good
      warnPercent: 6     // above good up to this: questionable; above this: probably wrong
    },

    // Hints shown with the verdict.
    hints: {
      timePair: "The two timings for this hole differ too much. Time 20 oscillations again.",
      outOfRange: "This reading is outside the usual range. Check the unit and the reading.",
      lengthPair: "The two lengths do not agree. Check the horizontal lines on the graph.",
      highError: "The error is high. Check the amplitude (about 4 degrees), that the knife-edge is horizontal and that distances are measured from the C.G."
    }
  };

  root.PracticalData = data;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = data;
  }
})(typeof window !== "undefined" ? window : globalThis);
